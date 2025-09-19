const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const app = express();
const port = 8000;

// Middleware to parse request bodies
app.use(express.urlencoded({ extended: false })); // Change to false if true isn't working
app.use(express.json());

app.use(express.static(path.join(__dirname, 'public'))); // Serve static files



// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/market', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => console.log("MongoDB connection successful"))
    .catch(err => console.error("MongoDB connection error:", err));

// Define the user and order schema
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true }
});

const orderSchema = new mongoose.Schema({
    name: String,
    orderid: { type: String, required: true }, // Removed unique: true
    email: String,
    product: String,
    quantity: Number,
    address: String,
    payment: String
});


// Create models based on the schemas
const User = mongoose.model("User", userSchema);
const Order = mongoose.model("Order", orderSchema);

// Serve the index page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve the login page
app.get('/login.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Serve the dashboard page
app.get('/dashboard.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Serve register page
app.get('/register.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'register.html'));
});

// Serve the success page after order submission
app.get('/Success.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'Success.html'));
});

// Registration route
app.post('/submit-order', async (req, res) => {
    try {
        // Auto-generate a unique order ID
        const newOrder = new Order({ 
            ...req.body, 
            orderid: new Date().getTime().toString() // Unique timestamp-based ID
        });

        await newOrder.save();
        console.log("✅ Order Saved:", newOrder);
        res.status(200).json({ message: "Order submitted successfully!", orderid: newOrder.orderid });

    } catch (error) {
        console.error("❌ MongoDB Error:", error);
        res.status(500).json({ message: "Failed to save order. Reason: " + error.message });
    }
});


// Login route
app.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        res.status(200).json({ message: "Login successful!" });
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ message: "An error occurred during login. Please try again." });
    }
});

// Order submission route
app.post('/submit-order', async (req, res) => {
    console.log("Received Order Data:", req.body); // Debugging line

    const { name, orderid, email, product, quantity, address, payment } = req.body;

    // Check if any field is missing
    if (!name || !orderid || !email || !product || !quantity || !address || !payment) {
        console.log("❌ Missing required fields!");
        return res.status(400).json({ message: "Missing required fields" });
    }

    try {
        const newOrder = new Order({ name, orderid, email, product, quantity, address, payment });
        await newOrder.save();
        console.log("✅ Order Saved:", newOrder);
        res.redirect('/Success.html');
    } catch (error) {
        console.error("Error saving order:", error);
        res.status(500).json({ message: "Failed to save order. Please try again." });
    }
});


// Start the server
app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
});
