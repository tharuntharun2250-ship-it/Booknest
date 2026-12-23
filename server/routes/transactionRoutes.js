
const express = require("express");
const mongoose = require("mongoose");

const Transaction = require("../models/Transaction");
const Book = require("../models/Book");
const Member = require("../models/Member");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.use(authMiddleware);

const FINE_PER_DAY = 5;

// Get all transactions
router.get("/", async (req, res) => {
  try {
    const transactions = await Transaction.find({
      manager: req.user.id
    })
      .populate("book", "title author")
      .populate("member", "name phone membershipId")
      .sort({ createdAt: -1 });

    const today = new Date();

    const result = transactions.map((transaction) => {
      const data = transaction.toObject();

      if (data.status === "Issued") {
        const due = new Date(data.dueDate);
        due.setHours(0, 0, 0, 0);

        const current = new Date(today);
        current.setHours(0, 0, 0, 0);

        const overdueDays = Math.max(
          0,
          Math.floor((current - due) / 86400000)
        );

        data.overdueDays = overdueDays;
        data.calculatedFine = overdueDays * FINE_PER_DAY;
      }

      return data;
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch transactions"
    });
  }
});

// Issue a book
router.post("/issue", async (req, res) => {
  try {
    const { bookId, memberId, issueDate, dueDate } = req.body;

    if (!bookId || !memberId || !issueDate || !dueDate) {
      return res.status(400).json({
        message: "Book, member, issue date and due date are required"
      });
    }

    if (
      !mongoose.isValidObjectId(bookId) ||
      !mongoose.isValidObjectId(memberId)
    ) {
      return res.status(400).json({
        message: "Invalid book or member ID"
      });
    }

    const issued = new Date(issueDate);
    const due = new Date(dueDate);

    if (
      Number.isNaN(issued.getTime()) ||
      Number.isNaN(due.getTime())
    ) {
      return res.status(400).json({
        message: "Invalid issue or due date"
      });
    }

    issued.setHours(0, 0, 0, 0);
    due.setHours(0, 0, 0, 0);

    if (due <= issued) {
      return res.status(400).json({
        message: "Due date must be after issue date"
      });
    }

    const [book, member] = await Promise.all([
      Book.findOne({
        _id: bookId,
        manager: req.user.id
      }),
      Member.findOne({
        _id: memberId,
        manager: req.user.id
      })
    ]);

    if (!book) {
      return res.status(404).json({
        message: "Book not found"
      });
    }

    if (!member) {
      return res.status(404).json({
        message: "Member not found"
      });
    }

    if (book.availableCopies < 1) {
      return res.status(400).json({
        message: "No available copies of this book"
      });
    }

    const existingIssue = await Transaction.findOne({
      manager: req.user.id,
      book: bookId,
      member: memberId,
      status: "Issued"
    });

    if (existingIssue) {
      return res.status(400).json({
        message: "This member already has this book issued"
      });
    }

    const updatedBook = await Book.findOneAndUpdate(
      {
        _id: bookId,
        manager: req.user.id,
        availableCopies: { $gt: 0 }
      },
      {
        $inc: { availableCopies: -1 }
      },
      { new: true }
    );

    if (!updatedBook) {
      return res.status(400).json({
        message: "Book is no longer available"
      });
    }

    try {
      const transaction = await Transaction.create({
        manager: req.user.id,
        book: bookId,
        member: memberId,
        issueDate: issued,
        dueDate: due,
        status: "Issued"
      });

      res.status(201).json({
        message: "Book issued successfully",
        transaction
      });
    } catch (error) {
      await Book.updateOne(
        { _id: bookId, manager: req.user.id },
        { $inc: { availableCopies: 1 } }
      );

      throw error;
    }
  } catch (error) {
    console.error("Issue error:", error.message);

    res.status(500).json({
      message: "Failed to issue book"
    });
  }
});

// Return a book
router.put("/return/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        message: "Invalid transaction ID"
      });
    }

    const transaction = await Transaction.findOne({
      _id: req.params.id,
      manager: req.user.id,
      status: "Issued"
    });

    if (!transaction) {
      return res.status(404).json({
        message: "Active issue record not found"
      });
    }

    const returnedBook = await Book.findOneAndUpdate(
      {
        _id: transaction.book,
        manager: req.user.id
      },
      {
        $inc: { availableCopies: 1 }
      },
      { new: true }
    );

    if (!returnedBook) {
      return res.status(404).json({
        message: "Book record not found"
      });
    }

    const returnDate = new Date();
    returnDate.setHours(0, 0, 0, 0);

    const dueDate = new Date(transaction.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    const overdueDays = Math.max(
      0,
      Math.floor((returnDate - dueDate) / 86400000)
    );

    transaction.status = "Returned";
    transaction.returnDate = returnDate;
    transaction.fine = overdueDays * FINE_PER_DAY;

    await transaction.save();

    res.json({
      message: "Book returned successfully",
      transaction,
      overdueDays,
      fine: transaction.fine
    });
  } catch (error) {
    console.error("Return error:", error.message);

    res.status(500).json({
      message: "Failed to return book"
    });
  }
});

module.exports = router;
