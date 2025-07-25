const express = require('express');
const cors = require('cors');
require('dotenv').config();
const app = express();
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');

app.use(cors());
app.use(express.json());




const uri = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASS}@cluster0.fvalijd.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;


// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    const roommateCollection = client.db('roommateDB').collection('roommate');
    const usersCollection = client.db('roommateDB').collection('users');

    app.get('/roommates', async (req, res) => {
      const result = await roommateCollection.find().toArray();
      res.send(result);
    })

    app.get('/roommates/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await roommateCollection.findOne(query);
      res.send(result)

    })

    // get api for my roommate post 

    app.get("/myroommatepost", async (req, res) => {
      const email = req.query.email;
      console.log("Received email:", email);

      const query = { email: email };
      const result = await roommateCollection.find(query).toArray();
      console.log("Found:", result);
      res.send(result);
    });


    app.put('/roommates/:id', async (req, res) => {
      const id = req.params.id;
      const filter = { _id: new ObjectId(id) }
      const updatedMate = req.body;
      const updatedDoc = {
        $set: updatedMate
      }
      const result = await roommateCollection.updateOne(filter, updatedDoc);
      res.send(result);
    })

    app.post('/roommates', async (req, res) => {
      const newMate = req.body;
      console.log(newMate);
      const result = await roommateCollection.insertOne(newMate);
      res.send(result);
    })


    app.delete('/roommates/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) }
      const result = await roommateCollection.deleteOne(query);
      res.send(result);
    })

    //APi s of User
    app.get('/users', async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    })

    app.post('/users', async (req, res) => {
      const userProfile = req.body;
      const result = await usersCollection.insertOne(userProfile);
      res.send(result)
    })

    //API for like
    app.patch('/roommates/like/:id', async (req, res) => {
      const id = req.params.id;

      try {
        const result = await roommateCollection.updateOne(
          { _id: new ObjectId(id) },
          { $inc: { likes: 1 } }
        );

        if (result.modifiedCount > 0) {
          res.send({ success: true, message: "Liked successfully!" });
        } else {
          res.send({ success: false, message: "No document updated." });
        }
      } catch (error) {
        res.status(500).send({ success: false, message: "Internal Server Error" });
      }
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log("Pinged your deployment. You successfully connected to MongoDB!");
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}
run().catch(console.dir);



app.get('/', (req, res) => {
  res.send('Roommate server is ready')
});

app.listen(port, () => {
  console.log(`server is running at port ${port}`);
})
