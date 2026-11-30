import mongoose  from "mongoose";
import { applyToJSON } from "./toJSONTransform";

export const ALLOWED_GENRES=[
    "fiction"
    ,"non-fiction"
    ,"science"
    ,"history"
    ,"fantasy"
    ,"other"
];

const bookSchema = new mongoose.Schema(
    {
        title : {
            type : String ,
            required : [true, "Title is required"],
            trim : true, 
            minlength: [1, "title must be at least one character"],
            maxlength : [100 , "title must be at most 100 char"]
        },
        author:{
            type : mongoose.Schema.Types.ObjectId,
            ref: "Author",
            required : [true , "Author is required"]
        },
        year : {
            type: Number,
            required: [true , "Year is required"],
            min: [1000, "Year must be at leat 1k"],
            max: [() => Date().getFullYear(), "year cannot be in the future"],
            validate:{
                validator : Number.isInteger,
                message: "year must be an integer"
            }
        },
        genre: {
            type : String,
            enum: {
                values : ALLOWED_GENRES,
                message : `Genre must be onf of : ${ALLOWED_GENRES.join(", ")}`
            },
            default: "other"
        },
        read : {
            type: Boolean, 
            default : false
        },
        rating :{
            type : Number,
            default : null ,
            validate: [
                {
                    validator: (v) => 
                        v === null || (typeof v === "number" && Number.isInteger(v) && v >=  1 && v<=5),
                    message : "rating must be null or an integer between 1 and 5"
                },
            ]
        },
        tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minlength: [1, "Each tag must be at least 1 character"],
          maxlength: [20, "Each tag must be at most 20 characters"]
        }
      ],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 5,
        message: "A book can have at most 5 tags"
      }
    }
  },
  { timestamps: true }
);

bookSchema.index(
  { title: 1, author: 1 },
  { unique: true, collation: { locale: "en", strength: 2 } }
);

applyToJSON(bookSchema);

export const Book = mongoose.model("Book", bookSchema);
 