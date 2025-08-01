require('dotenv').config(); // Added semicolon
const axios = require("axios")
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser= require("body-parser")

const MEquipments = require('./MEquipments');
const MSupplies = require('./MSupplies');
const MNassa = require('./MNassa');

const app = express();

// CORS initialization
app.use(cors({ origin: ["http://localhost:3000","http://localhost:3001","http://localhost:3002"], methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));

// Database initialization
mongoose.set("strictQuery", false);
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/hamernassaDB")
    .then(() => console.log("Database connected successfully"))
    .catch(err => console.error(err));

// Define the schemas
const medicalEquipmentSchema = new mongoose.Schema({ key: { type: Number, unique: true }, name: String, price: String, unit: String });
const medicalSuppliesSchema = new mongoose.Schema({ key: { type: Number, unique: true }, name: String, price: String, unit: String });
const nassaChemicalsSchema = new mongoose.Schema({ key: { type: Number, unique: true }, name: String, price: String, unit: String });

const MedicalEquipment = mongoose.model("MedicalEquipment", medicalEquipmentSchema);
const MedicalSupplies = mongoose.model("MedicalSupplies", medicalSuppliesSchema);
const NassaChemical = mongoose.model("NassaChemical", nassaChemicalsSchema);

// Setting up collections
const initializeCollections = async () => {
    const equipCollection = await MedicalEquipment.findOne();
    const supplyCollection = await MedicalSupplies.findOne();
    const nassaCollection = await NassaChemical.findOne();

    if (!equipCollection) {
        await MedicalEquipment.insertMany(MEquipments);
        console.log('Medical equipments are successfully saved to the database!');
    } else {
        console.log("Have data in Medical Equipment");
    }

    if (!supplyCollection) {
        await MedicalSupplies.insertMany(MSupplies);
        console.log("Medical supplies saved");
    } else {
        console.log("Have data in Medical Supplies");
    }

    if (!nassaCollection) {
        await NassaChemical.insertMany(MNassa);
        console.log("Nassa Chemicals Saved");
    } else {
        console.log("Have data in Nassa Chemicals");
    }

   // mongoose.connection.close(); // Close the connection after all operations
};

initializeCollections();

// Endpoint to get Medical Equipment
app.get("/equipments", async (req, res) => {
    try {
        const equipments = await MedicalEquipment.find();
        res.status(200).json(equipments);
        
    } catch (error) {
        console.error(error);
        res.status(500).send("Internal Server Error: " + error.message);
     }
});

// Endpoint to insert Medical Supplies
app.get("/supply", async (req, res) => {
    try{
        const supply = await MedicalSupplies.find();
        res.status(200).json(supply)
       
    }
    catch(error){
        console.error(error)
         res.status(500).send("Internal Server Error: " + error.message);
    }
});

// Endpoint to insert Nassa Chemicals
app.get("/nassa", async (req, res) => {
  try{
    const nassa= await NassaChemical.find()
    res.status(200).json(nassa)
  }
    catch(error){
        console.error(error)
         res.status(500).send("Internal Server Error: " + error.message);
    }

});



// Reusable function to send Telegram messages
async function sendTelegramMessage(url, chatId, text) {
    try {
        const response = await axios.post(url, {
            chat_id: chatId,
            text: text,
        }, {
            headers: {
                'Content-Type': 'application/json',
            }
        });

        if (response.status === 200) {
            console.log("Message sent successfully");
        } else {
            console.error("Failed to send message");
        }
    } catch (error) {
        console.error("Error sending message:", error);
    }
}

app.post("/review", async (req, res) => {
    const review = req.body;
    console.log(review);
    const salesPerson=review.sales
    const currentDate = new Date();
    const month = currentDate.getMonth();
    const dayOfMonth = currentDate.getDate();
    const year = currentDate.getFullYear();
    const dayNames = [ "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday" ];
    const dayName = dayNames[currentDate.getDay()];
    const formattedDate = `${dayName}--${dayOfMonth}-${month + 1}-${year}`;
    console.log(formattedDate); 
    // Telegram tokens and IDs
    const TOKEN = process.env.REACT_APP_TELEGRAM_TOKEN;
    const CHAT_ID = process.env.REACT_APP_CHAT_ID;
    const MAHDUTOK = process.env.MAHDU_APP_TELEGRAM_TOKEN;
    const MAHDUID = process.env.MAHDU_APP_CHAT_ID;

    const mediUrl = `https://api.telegram.org/bot${MAHDUTOK}/sendMessage`;
    const url = `https://api.telegram.org/bot${TOKEN}/sendMessage`;

    // Generate message text
    const messageText = `New message\nDate: ${formattedDate}\nPhone: ${review.phone}\nTIN: ${review.TIN}\nItems:\n ${review.items.map(item => item.name + ": " + item.price + "birr x " + item.quantity + "=" + item.price * item.quantity + "birr\n").join("")}
         \n Each Items Total: ${review.eachTotal}
         \n Total:${review.Total}`;

    // Send messages to  Telegram chats based on the name of the selected sales
       switch(salesPerson){
        case "Robel":
            await sendTelegramMessage(url, CHAT_ID, messageText); // First request
            console.log("Sent only to Robel");
            break;
        case "Mahider":
            await sendTelegramMessage(mediUrl, MAHDUID, messageText); // Second request
            console.log("Sent only to Mahider");
            break;
      }
        
       // Send a single response
    res.status(201).send("Review received successfully");
});



// Admin gets for Hamernassa

app.post("/admin/update", async (req, res) => {
    const adminValue = req.body;
    console.log(adminValue);
    const unique = adminValue.unique;
    console.log(unique);
    
     // Retrieve the collections
    const equipCollection = await MedicalEquipment.find();
    const supplyCollection = await MedicalSupplies.find();
    const nassaCollection = await NassaChemical.find();

    // an updating function
    async function updateItem(collection, unique, adminValue) {
        // Find the index of the item in the array
        const index = collection.findIndex(item => item.key === unique);

        if (index !== -1) {
            const updatedItem = { ...collection[index]._doc, ...adminValue }; // Use _doc to get the raw document
            
            console.log(`updated item ${unique}:`, updatedItem);
            
            // Persist changes back to the database using the model
            await collection[index].updateOne(updatedItem);
            
             // You can also send a response back to the client
            res.status(200).json({message:"updated",data:updatedItem,adminValue})
        } else {
            console.log(`item with ${unique} not found`);
        }
    }
    
    // Update items 
    await updateItem(equipCollection, unique, adminValue);
    await updateItem(supplyCollection, unique, adminValue);
    await updateItem(nassaCollection, unique, adminValue);
});

//stock identifier
let stocks = []; // To store stock values

// for admin
app.post("/admin/stock", async (req, res) => {
    const { stockAvailable, identifier } = req.body;

    // Check if the item already exists in the stocks array
    const existingStockIndex = stocks.findIndex(stock => stock.identifier === identifier);

    if (existingStockIndex !== -1) {
        // Update the existing entry
        stocks[existingStockIndex].stockAvailable = stockAvailable;
    } else {
        // Add a new entry
        stocks.push({ stockAvailable, identifier });
    }

    console.log("Updated stocks:", stocks);
    res.status(200).json({ message: "Stock Availability Updated", data: { stockAvailable, identifier } });
});

// for user
app.get("/admin/stock", async (req, res) => {
    res.status(200).json({ message: "Stock Availability", data: stocks });
});

//gets for adding more items 

//medical euipment
app.post("/admin/me", async (req, res) => {
  const meID = req.body; // Assuming the request body contains the medical equipment data

  try {
    // Use insertOne to add the medical equipment to the database
    const savedMe = await MedicalEquipment.create(meID); // Using Mongoose's `create` method
    console.log(savedMe)
    res.status(200).json({ message: "Medical equipment added successfully", data: savedMe,meID });
    
  } catch (error) {
    console.error("Error adding medical equipment:", error);
    res.status(500).json({ error: "Failed to add medical equipment" });
    
  }
});

//medical supplies
app.post("/admin/ms", async(req,res)=>{
    const msID=req.body
    try{
      const savedMs= await MedicalSupplies.create(msID); //Using create method 
      console.log(savedMs)
      res.status(200).json({message:"Medical supplies added successfully", data:savedMs,msID})
    } catch(error){
      console.error("Error adding medical supplies:", error)
      res.status(500).json({error: "Failed to add"})
    }
    
   
})

//chemical
app.post("/admin/ch",async(req,res)=>{
    const chID=req.body

    try{
        const savedCh = await NassaChemical.create(chID); //using create method
        console.log(savedCh)
        res.status(200).json({message:"Nassa Chemical added successfully", data: savedCh,chID})
        
    }catch(error){
        console.error("Error adding chemicals:", error)
        res.status(500).json({error:"Failed to add"})
    }

   
})

app.listen(4000, () => {
    console.log("Working on port 4000");
});
