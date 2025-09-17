const express = require("express");
const app = express();
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const port = process.env.PORT || 4000;

//middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.1yjndj5.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    // await client.connect();

    const usersCollection = client.db("postmanCRUD").collection("users");
    const coursesCollection = client.db("postmanCRUD").collection("courses");

    // read all data
    app.get("/users", async (req, res) => {
      const result = await usersCollection.find().toArray();
      res.send(result);
    });

    // post
    app.post("/users", async (req, res) => {
      try {
        const user = req.body;

        if (!user.name) {
          return res
            .status(400)
            .json({ success: false, message: "Name is required" });
        }

        // MongoDB insert
        const result = await usersCollection.insertOne(user);

        res.status(200).json({
          success: true,
          message: "User created successfully",
          insertedId: result.insertedId,
          user,
        });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // delete a user
    app.delete("/users/:id", async (req, res) => {
      try {
        const id = req.params.id;
        // console.log("Deleting user with id:", id);

        const result = await usersCollection.deleteOne({
          _id: new ObjectId(id),
        });

        if (result.deletedCount === 0) {
          return res
            .status(404)
            .json({ success: false, message: "User not found" });
        }

        res.status(200).json({
          success: true,
          message: "User deleted successfully",
          deletedId: id,
        });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // update a user
    app.put("/users/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const { rollNumber, student } = req.body; // শুধু দুইটা field নিলাম

        // MongoDB update
        const result = await usersCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { rollNumber, student } } // শুধু update হবে এই দুইটা
        );

        if (result.matchedCount === 0) {
          return res
            .status(404)
            .json({ success: false, message: "User not found" });
        }

        res.status(200).json({
          success: true,
          message: "User updated successfully",
          modifiedCount: result.modifiedCount,
          updatedFields: { rollNumber, student },
        });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // get singel user
    app.get("/users/:id", async (req, res) => {
      try {
        const id = req.params.id;

        const user = await usersCollection.findOne({ _id: new ObjectId(id) });

        if (!user) {
          return res
            .status(404)
            .json({ success: false, message: "User not found" });
        }

        res.status(200).json({ success: true, user });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // course api
    // read all data
    app.get("/courses", async (req, res) => {
      const result = await coursesCollection.find().toArray();
      res.send(result);
    });

    // POST new course
    app.post("/courses", async (req, res) => {
      try {
        const course = req.body;

        // validation
        if (!course.courseName) {
          return res
            .status(400)
            .json({ success: false, message: "Course name is required" });
        }

        // insert into MongoDB
        const result = await coursesCollection.insertOne(course);

        res.status(200).json({
          success: true,
          message: "Course created successfully",
          insertedId: result.insertedId,
          course,
        });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // delete a course
    app.delete("/courses/:id", async (req, res) => {
      const id = req.params.id;
      console.log("Deleting user with id:", id);
      const result = await coursesCollection.deleteOne({
        _id: new ObjectId(id),
      });

      if (!result.deletedCount) {
        return res
          .status(404)
          .send({ success: false, message: "User not found" });
      }

      res.send({ success: true, message: "User deleted", deletedId: id });
    });

    // update a course
    app.put("/courses/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const { coursePrice, deadline } = req.body; // 

        // MongoDB update
        const result = await coursesCollection.updateOne(
          { _id: new ObjectId(id) },
          { $set: { coursePrice, deadline } } 
        );

        if (result.matchedCount === 0) {
          return res
            .status(404)
            .json({ success: false, message: "Course not found" });
        }

        res.status(200).json({
          success: true,
          message: "Course updated successfully",
          modifiedCount: result.modifiedCount,
          updatedFields: { coursePrice, deadline },
        });
      } catch (err) {
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // get singel user
    app.get("/courses/:id", async (req, res) => {
      try {
        const id = req.params.id;

        const user = await coursesCollection.findOne({ _id: new ObjectId(id) });

        if (!user) {
          return res
            .status(404)
            .json({ success: false, message: "User not found" });
        }

        res.status(200).json({ success: true, user });
      } catch (err) {   
        res.status(500).json({ success: false, message: err.message });
      }
    });

    // Send a ping to confirm a successful connection
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
    // Ensures that the client will close when you finish/error
    // await client.close();
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("CRUD Server is Running");
});

app.listen(port, () => {
  console.log(`Postman with CRUD operation on port ${port}`);
});
