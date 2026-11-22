export const ALLOWED_GENRES = [
    "fiction",
    "non-fiction","science","history" , "fantasy" , "biography"
];
export function validateBook(body){
    if (!body ||typeof body !== "object" || Array.isArray(body)){
        return {error : "Request body must be a JSON object"};
    }

    const title = typeof body.title === "string" ? body.title.trim() : "";
    if (title.length <1 || title.length >100){
        return {error: "title must be between 1 and 100 characters"};
    }

    const author = typeof body.author === "string" ? body.author.trim() : "";
    if (author.length < 1 || author.length > 100){
        return {error : "Author must be between 1 and 100 characters"};
    }

    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(body.year) ||body.year < 1000 || body.year > currentYear){
        return {error : `Year must be and integer between 1000 and ${currentYear}`};
    }

    if (!ALLOWED_GENRES.includes(body.genre)){
        return {error: `Genre must be one of: ${ALLOWED_GENRES.join(", ")}`};
    }

    const read = body.read === underfined ? false : body.read;
    if (typeof read !== "boolean"){
        return {error: "Read status must be a boolean (true of false)"};
    }

    const rating = body.rating === undefined ? null : body.rating;
    if (rating !== null && (!Number.isInteger(rating) || rating<1 ||rating >5)){
        return {error: "Rating must be an integer from 1 to 5, or null"};
    }

    if (!read && rating !== null){
        return {error: "Cannot rate and unread book ; rating must be null when read is false"};
    }

    return{
        data:{
            title,
            author, year:body.year , genre:body.genre, read , rating
        }
    };


}