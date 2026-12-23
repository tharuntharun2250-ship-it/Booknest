
const express = require("express");
const mongoose = require("mongoose");
const Book = require("../models/Book");
const Transaction = require("../models/Transaction");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

// Get all books belonging to the logged-in manager
router.get("/", async (req, res) => {
  try {
    const books = await Book.find({
      manager: req.user.id
    }).sort({ createdAt: -1 });

    res.json(books);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch books"
    });
  }
});

// Add a new book
router.post("/", async (req, res) => {
  try {
    const {
      title,
      author,
      isbn,
      category,
      publisher,
      totalCopies
    } = req.body;

    if (!title || !author || totalCopies === undefined) {
      return res.status(400).json({
        message: "Title, author and total copies are required"
      });
    }

    const copies = Number(totalCopies);

    if (!Number.isInteger(copies) || copies < 1) {
      return res.status(400).json({
        message: "Total copies must be a positive whole number"
      });
    }

    const book = await Book.create({
      manager: req.user.id,
      title,
      author,
      isbn,
      category,
      publisher,
      totalCopies: copies,
      availableCopies: copies
    });

    res.status(201).json({
      message: "Book added successfully",
      book
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This ISBN is already registered"
      });
    }

    res.status(500).json({
      message: "Failed to add book"
    });
  }
});

// Update a book
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    const book = await Book.findOne({
      _id: req.params.id,
      manager: req.user.id
    });

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const {
      title,
      author,
      isbn,
      category,
      publisher,
      totalCopies
    } = req.body;

    if (totalCopies !== undefined) {
      const copies = Number(totalCopies);
      const issuedCopies = book.totalCopies - book.availableCopies;

      if (
        !Number.isInteger(copies) ||
        copies < 1 ||
        copies < issuedCopies
      ) {
        return res.status(400).json({
          message: "Total copies cannot be less than currently issued copies"
        });
      }

      book.totalCopies = copies;
      book.availableCopies = copies - issuedCopies;
    }

    if (title !== undefined) book.title = title;
    if (author !== undefined) book.author = author;
    if (isbn !== undefined) book.isbn = isbn;
    if (category !== undefined) book.category = category;
    if (publisher !== undefined) book.publisher = publisher;

    await book.save();

    res.json({
      message: "Book updated successfully",
      book
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This ISBN is already registered"
      });
    }

    res.status(500).json({
      message: "Failed to update book"
    });
  }
});

// Delete a book
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid book ID"
      });
    }

    const book = await Book.findOne({
      _id: req.params.id,
      manager: req.user.id
    });

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    const activeTransaction = await Transaction.findOne({
      book: book._id,
      manager: req.user.id,
      status: "Issued"
    });

    if (activeTransaction) {
      return res.status(400).json({
        message: "Cannot delete a book that is currently issued"
      });
    }

    await book.deleteOne();

    res.json({
      message: "Book deleted successfully"
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete book"
    });
  }
});

module.exports = router;
