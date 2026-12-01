const express = require("express");
const cors = require("cors");
const multer = require("multer");
const path = require("path");
const Joi = require("joi");
const fs = require("fs");
const { randomUUID } = require("crypto");

const app = express();

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(cors());

const imageFolder = path.join(__dirname, "public", "images");

fs.mkdirSync(imageFolder, { recursive: true });
const imageTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, imageFolder);
  },

  filename: (req, file, cb) => {
    cb(null, randomUUID() + imageTypes[file.mimetype]);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    if (imageTypes[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error("Choose a JPG, PNG, or WebP image."));
    }
  },
});

const removeUpload = (req) => {
  if (req.file) {
    fs.unlink(req.file.path, () => {});
  }
};

const insights = [
  {
    "_id": 1,
    "title": "Turning AI Strategy Into Business Value",
    "img_name": "images/holoscreens.jpg",
    "category": "AI Solutions",
    "author": "SwiftMesh Editorial Team",
    "date": "Oct 05, 2026",
    "read_time": "8 min read",
    "description": "How practical AI strategy helps organizations turn emerging technology into measurable results.",
    "article_url": "#"
  },
  {
    "_id": 2,
    "title": "Building Resilient LLM Workflows",
    "img_name": "images/insights2.jpg",
    "category": "AI Solutions",
    "author": "SwiftMesh Editorial Team",
    "date": "Sep 28, 2026",
    "read_time": "6 min read",
    "description": "Practical guidance for designing reliable large-language-model workflows for real business use.",
    "article_url": "llm-workflows.html"
  },
  {
    "_id": 3,
    "title": "Scaling Kubernetes Past 10,000 Nodes",
    "img_name": "images/insights3.jpg",
    "category": "Cloud Native",
    "author": "SwiftMesh Editorial Team",
    "date": "Sep 22, 2026",
    "read_time": "9 min read",
    "description": "Strategies for operating large-scale cloud infrastructure with confidence.",
    "article_url": "#"
  },
  {
    "_id": 4,
    "title": "Zero Trust Architecture Paradigms",
    "img_name": "images/insights4.jpg",
    "category": "Cybersecurity",
    "author": "SwiftMesh Editorial Team",
    "date": "Sep 15, 2026",
    "read_time": "7 min read",
    "description": "An overview of modern security approaches built around continuous verification.",
    "article_url": "#"
  },
  {
    "_id": 5,
    "title": "Why We Swapped to Monorepos",
    "img_name": "images/insights5.jpg",
    "category": "Engineering",
    "author": "SwiftMesh Editorial Team",
    "date": "Sep 08, 2026",
    "read_time": "5 min read",
    "description": "Why development teams may choose a monorepo structure to improve collaboration.",
    "article_url": "#"
  },
  {
    "_id": 6,
    "title": "The Pitfalls of Agentic RAG Systems",
    "img_name": "images/insights6.jpg",
    "category": "AI Solutions",
    "author": "SwiftMesh Editorial Team",
    "date": "Aug 29, 2026",
    "read_time": "11 min read",
    "description": "Common challenges to consider when developing agentic retrieval-augmented generation systems.",
    "article_url": "#"
  },
  {
    "_id": 7,
    "title": "Optimizing Serverless Cold Starts",
    "img_name": "images/insights7.jpg",
    "category": "Cloud Native",
    "author": "SwiftMesh Editorial Team",
    "date": "Aug 14, 2026",
    "read_time": "4 min read",
    "description": "Practical ways to reduce delays when serverless applications first start.",
    "article_url": "#"
  },
  {
    "_id": 8,
    "title": "Building Cyber Resilience Before It's Needed",
    "img_name": "images/cube.jpg",
    "category": "Cybersecurity",
    "author": "SwiftMesh Editorial Team",
    "date": "Oct 2026",
    "read_time": "6 min read",
    "description": "How organizations can prepare their security strategy before a cyber incident occurs.",
    "article_url": "#"
  },
  {
    "_id": 9,
    "title": "Why Great Tech Teams Are Built Differently",
    "img_name": "images/table.jpg",
    "category": "Talent Strategy",
    "author": "SwiftMesh Editorial Team",
    "date": "Jul 30, 2026",
    "read_time": "7 min read",
    "description": "The people, processes, and technical foundations that help high-performing teams succeed.",
    "article_url": "#"
  },
  {
    "_id": 10,
    "title": "Building Digital Products With Confidence",
    "img_name": "images/team.jpg",
    "category": "Digital Delivery",
    "author": "SwiftMesh Editorial Team",
    "date": "Jul 18, 2026",
    "read_time": "6 min read",
    "description": "How focused teams bring digital products from an initial idea to successful delivery.",
    "article_url": "#"
  }
];

app.get("/api/swiftmesh", (req, res) => {
  res.send(insights);
});

app.post("/api/swiftmesh", upload.single("image"), (req, res) => {
  const result = validateInsight(req.body);

  if (result.error) {
    removeUpload(req);

    res.status(400).send({
      message: result.error.details[0].message,
    });
    return;
  }

  if (!req.file) {
    res.status(400).send({
      message: "Please choose an image.",
    });
    return;
  }

  const insight = {
    _id: Math.max(0, ...insights.map((item) => item._id)) + 1,
    title: result.value.title,
    author: result.value.author,
    category: result.value.category,
    description: result.value.description,
    img_name: `images/${req.file.filename}`,
    date: new Date().toLocaleDateString(),
    read_time: "3 min read",
    article_url: "#",
  };

  insights.push(insight);

  res.status(201).send(insight);
});

const validateInsight = (insight) => {
  const schema = Joi.object({
    title: Joi.string().trim().min(5).max(120).required(),

    author: Joi.string().trim().min(2).max(80).required(),

    category: Joi.string()
      .valid(
        "AI Solutions",
        "Cloud Native",
        "Cybersecurity",
        "Engineering",
        "Talent Strategy",
        "Digital Delivery"
      )
      .required(),

    description: Joi.string().trim().min(20).max(2000).required(),
  });

  return schema.validate(insight);
};

const port = process.env.PORT || 3001;

const articleSchema = Joi.object({
  title: Joi.string().trim().min(3).max(120).required(),
  description: Joi.string().trim().min(10).max(1000).required(),
});

app.put("/api/swiftmesh/:id", upload.single("image"), (req, res) => {
  const article = insights.find(
    (item) => item._id === Number(req.params.id)
  );

  if (!article) {
    removeUpload(req);
    return res.status(404).json({ message: "Article not found." });
  }
  const { error, value } = articleSchema.validate(req.body);

  if (error) {
    removeUpload(req);

    return res.status(400).json({
      message: error.details[0].message,
    });
  }

  article.title = value.title;
  article.description = value.description;

  if (req.file) {
    article.img_name = `images/${req.file.filename}`;
  }

  res.status(200).json(article);
});

app.delete("/api/swiftmesh/:id", (req, res) => {
  const schema = Joi.number().integer().positive().required();
  const { error, value } = schema.validate(req.params.id);

  if (error) {
    return res.status(400).json({
      message: "Article ID must be a positive whole number.",
    });
  }

  const index = insights.findIndex(
    (item) => item._id === value
  );

  if (index === -1) {
    return res.status(404).json({ message: "Article not found." });
  }
  const [deleted] = insights.splice(index, 1);
  res.status(200).json(deleted);
});

app.use((error, req, res, next) => {
  res.status(400).json({
    message: error.code === "LIMIT_FILE_SIZE"
      ? "Your image must be 5 MB or smaller."
      : error.message,
  });
});

app.listen(port, () => {
  console.log("Server is running");
});