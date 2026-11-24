import express from "express" ;
import cors from "cors" ; 
import { getAllBooks,
    getBookById,
    createBook,
    updateBook,
    deleteBook

 } from "./booksStore.js";

import { ALLOWED_GENRES , validateBook } from "./validate.js";

const app = express();

const PORT = process.env.PORT || 3000;

const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(cors({origin: CLIENT_ORIGIN}));

app.use(express.json());

app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status == 400 && "body" in err) {
        return res.status(400).json({error:"Invalid JSON in request body"});
    }
    next(err);
});

function parsePositiveId(idParam){
    if (!/^[1-9]\d*$/.test(idParam))return null ;
    return Number(idParam);
}

function isDuplicateBook (books , title , author , excludeId = null){
    return books.some(
        (b) => 
        b.id !== excludeId &&
        b.title.toLowerCase() === title.toLowerCase() && 
        b.author.toLowerCase() === author.toLowerCase()
    );
}

app.get("/api/stats" , async (req , res , next) =>{
    try{
        const books = await getAllBooks();
        const total = books.length;
        const read = books.filter((b) => b.read).length;
        const unread = total - read ; 

        const ratedBooks = books.filter((b) => b.rating !== null);

        const averageRating = 
        ratedBooks.length > 0 ? Number((ratedBooks.reduce((sum,b) => sum+b.rating, 0) /ratedBooks.length).toFixed(1)) : null ;

        const byGenre = {} ;
        for (const book of books){
            byGenre[book.genre] = (byGenre[book.genre] || 0) + 1;
        }

    res.json({total, read , unread , averageRating, byGenre});
    } catch(err) {
        next(err);
    }
});

app.get("/api/books" , async (req , res, next) => {
    try {
        const {genre , read , q , sort = "id" , order = "asc", limit ="50" , page ="1"} = req.query;

    for(const val of [genre , read , q , sort , order , limit, page]){
        if (Array.isArray(val)){
            return res.status(400).json({error: "Repeated suery parameters are not allowed"});
        }
    }

    let result = await getAllBooks();

    if (genre !== undefined){
        if (!ALLOWED_GENRES.includes(genre)){
            return res.status(400).json({error :`Invalid genre. Allowed: ${ALLOWED_GENRES.join(", ")}`});
        }
        result = result.filter((b) => b.genre === genre);
    }

    if (read !== undefined){
        if (read !== "true" && read !== "false"){
            return res.status(400).json({error : "Query parameter 'read' must be either 'true' or 'false'"});
        }
        const isRead = read === "true";
        result = result.filter((b) => b.read == isRead);
    }

    if(q !== undefined && q.trim() !==""){
        const term = q.trim().toLowerCase();
        result = result.filter((b) => b.title.toLowerCase().includes(term)  || b.author.toLowerCase().includes(term));
    }
    const allowedSortFields = ["id" , "title" , "author" , "year" , "rating"];
    if (!allowedSortFields.includes(sort)){
        return res.status(400).json({error : `Invalid sort field. Allower ${allowedSortFields.join(", ")}`});
    }
    if (order !== "asc" && order !== "desc"){
        return res.status(400).json({error : "Order must be 'asc' or 'desc' "});
    }

    const dir = order === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => {
        if (sort == "rating"){
            if (a.rating === null && b.rating === null) return 0;
            if (a.rating === null) return 1;
            if (b.rating === null) return -1;
            return (a.rating - b.rating) * dir;
        }

        if (typeof a[sort] === "string"){
            return a[sort].localeCompare(b[sort])*dir;
        }
        return (a[sort] - b[sort]) * dir ;
    });

    if(!/^[1-9]\d*$/.test(limit) || Number(limit)>50){
        return res.status(400).json({error: "Limit must be an integer between 1 and 50"});
    }
    if (!/^[1-9]\d*$/.test(page)) {
      return res.status(400).json({ error: "Page must be a positive integer" });
    }

    const limitNum = Number(limit);
    const pageNum = Number(page);
    const startIndex = (pageNum - 1) * limitNum;
    const paginated = result.slice(startIndex, startIndex + limitNum);

    res.json(paginated);
  } catch (err) {
    next(err);
  }
});
app.get("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book ID must be a positive integer" });
    }

    const book = await getBookById(id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.json(book);
  } catch (err) {
    next(err);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const { error, data } = validateBook(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const books = await getAllBooks();
    if (isDuplicateBook(books, data.title, data.author)) {
      return res.status(409).json({ error: "A book with this title and author already exists" });
    }

    const created = await createBook(data);
    res.status(201).location(`/api/books/${created.id}`).json(created);
  } catch (err) {
    next(err);
  }
});

app.put("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book ID must be a positive integer" });
    }

    const existing = await getBookById(id);
    if (!existing) {
      return res.status(404).json({ error: "Book not found" });
    }

    const { error, data } = validateBook(req.body);
    if (error) {
      return res.status(400).json({ error });
    }

    const books = await getAllBooks();
    if (isDuplicateBook(books, data.title, data.author, id)) {
      return res.status(409).json({ error: "Another book with this title and author already exists" });
    }

    const updated = await updateBook(id, data);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

app.patch("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book ID must be a positive integer" });
    }

    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ error: "Request body must be a JSON object" });
    }

    const existing = await getBookById(id);
    if (!existing) {
      return res.status(404).json({ error: "Book not found" });
    }

    const merged = {
      ...existing,
      ...req.body,
      ...(req.body.read === false && req.body.rating === undefined ? { rating: null } : {})
    };

    const { error, data } = validateBook(merged);
    if (error) {
      return res.status(400).json({ error });
    }

    const books = await getAllBooks();
    if (isDuplicateBook(books, data.title, data.author, id)) {
      return res.status(409).json({ error: "Another book with this title and author already exists" });
    }

    const updated = await updateBook(id, data);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book ID must be a positive integer" });
    }

    const deleted = await deleteBook(id);
    if (!deleted) {
      return res.status(404).json({ error: "Book not found" });
    }

    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

app.get("/api/crash", async (req, res, next) => {
  try {
    throw new Error("Simulated server crash for testing");
  } catch (err) {
    next(err);
  }
});

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});



