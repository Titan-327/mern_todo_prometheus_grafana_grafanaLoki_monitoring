const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');
const auth = require('../middleware/auth');

// Get all todos for the logged-in user
router.get('/', auth, async (req, res) => {
    try {
        const todos = await Todo.find({ userId: req.user }).sort({ createdAt: -1 });
        res.json(todos);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create a new todo
router.post('/', auth, async (req, res) => {
    try {
        const { title, body } = req.body;
        const newTodo = new Todo({ title, body, userId: req.user });
        await newTodo.save();
        res.status(201).json(newTodo);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update todo content (title/body)
router.put('/:id', auth, async (req, res) => {
    try {
        const { title, body } = req.body;
        const todo = await Todo.findOneAndUpdate(
            { _id: req.params.id, userId: req.user },
            { title, body },
            { new: true }
        );
        if (!todo) return res.status(404).json({ message: 'Todo not found' });
        res.json(todo);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Mark todo as completed (or toggle status)
router.patch('/:id/status', auth, async (req, res) => {
    try {
        const { status } = req.body; // Expects 'pending' or 'completed'
        const todo = await Todo.findOneAndUpdate(
            { _id: req.params.id, userId: req.user },
            { status },
            { new: true }
        );
        if (!todo) return res.status(404).json({ message: 'Todo not found' });
        res.json(todo);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Delete a todo
router.delete('/:id', auth, async (req, res) => {
    try {
        const todo = await Todo.findOneAndDelete({ _id: req.params.id, userId: req.user });
        if (!todo) return res.status(404).json({ message: 'Todo not found' });
        res.json({ message: 'Todo deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;