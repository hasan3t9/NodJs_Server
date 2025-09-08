const express = require("express");
const app = express();
const cors = require("cors");
app.use(cors());
app.use(express.json());
const port = process.env.PORT || 3000;

const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const uri =
  "mongodb+srv://node-js-db:dsnlnG4LEafm1QoY@cluster0.qycon3j.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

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
    await client.connect();
    const db = client.db("node-js-db");
    const usersCollection = db.collection("users");
    const postsCollection = db.collection("posts");

    app.post("/users", async (req, res) => {
      const user = req.body;
      const result = await usersCollection.insertOne(user);
      res.send(result);
    });

    app.get("/users", async (req, res) => {
      try {
        const email = req.query.email;

        if (!email) {
          return res
            .status(400)
            .send({ error: "Email query parameter is required" });
        }

        const user = await usersCollection.findOne({ email: email });
        if (!user) {
          return res.status(404).send({ error: "User not found" });
        }

        res.send(user);
      } catch (error) {
        console.error(error);
        res.status(500).send({ error: "Internal server error" });
      }
    });

    app.get("/users/:email/role", async (req, res) => {
      const email = req.params.email;

      const user = await usersCollection.findOne({ email });

      if (!user) {
        return res
          .status(404)
          .send({ message: "User not found", role: "user" });
      }

      res.send({ role: user.role || "user" });
    });

    // post collection data

    app.post("/posts", async (req, res) => {
      const post = req.body;
      post.status = "pending";
      post.createdAt = new Date();
      const result = await postsCollection.insertOne(post);
      res.send(result);
    });

    app.get("/posts", async (req, res) => {
      const status = req.query.status;
      let query = {};
      if (status) {
        query.status = status;
      }
      const result = await postsCollection
        .find(query)
        .sort({ createdAt: -1 })
        .toArray();
      res.send(result);
    });

    app.patch("/posts/:id", async (req, res) => {
      const id = req.params.id;
      const { status } = req.body;
      const filter = { _id: new ObjectId(id) };
      const updateDoc = {
        $set: { status: status },
      };
      const result = await postsCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    // my post

    // Get posts by user email
    app.get("/posts/user", async (req, res) => {
      const email = req.query.email;
      if (!email) return res.status(400).send({ message: "Email required" });

      const result = await postsCollection.find({ email }).toArray();
      res.send(result);
    });

    // Delete a post
    app.delete("/posts/:id", async (req, res) => {
      const id = req.params.id;
      const result = await postsCollection.deleteOne({ _id: new ObjectId(id) });
      res.send(result);
    });

    // Edit/update a post
    app.patch("/posts/:id", async (req, res) => {
      const id = req.params.id;
      const updatedPost = req.body;
      const result = await postsCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updatedPost }
      );
      res.send(result);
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
  res.send("Node js Server is running");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});

// node-js-db
// dsnlnG4LEafm1QoY

// POST /posts -> User submits a post

// app.post("/posts", async (req, res) => {
//   const post = req.body;
//   post.status = "pending";
//   post.createdAt = new Date();
//   const result = await postsCollection.insertOne(post);
//   res.send(result);
// });

// // GET /posts/approved -> Get only approved posts (for public UI)
// app.get("/posts/approved", async (req, res) => {
//   const posts = await postsCollection.find({ status: "approved" }).toArray();
//   res.send(posts);
// });

// // GET /posts/pending -> Admin sees pending posts
// app.get("/posts/pending", async (req, res) => {
//   const pendingPosts = await postsCollection.find({ status: "pending" }).toArray();
//   res.send(pendingPosts);
// });

// // PATCH /posts/:id/approve -> Admin approves a post
// app.patch("/posts/:id/approve", async (req, res) => {
//   const { id } = req.params;
//   const result = await postsCollection.updateOne(
//     { _id: new ObjectId(id) },
//     { $set: { status: "approved" } }
//   );
//   res.send(result);
// });

// const handleSubmit = async (e) => {
//   e.preventDefault();
//   const post = {
//     title: e.target.title.value,
//     content: e.target.content.value,
//     authorEmail: user.email,
//   };

//   const res = await axios.post("/posts", post);
//   if (res.data.insertedId) {
//     toast.success("Post submitted for approval!");
//   }
// };

// const { data: pendingPosts = [] } = useQuery({
//   queryKey: ["pending-posts"],
//   queryFn: async () => {
//     const res = await axios.get("/posts/pending");
//     return res.data;
//   },
// });

// const handleApprove = async (id) => {
//   await axios.patch(`/posts/${id}/approve`);
//   toast.success("Post approved!");
//   refetch(); // if using react-query
// };
