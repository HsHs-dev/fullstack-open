const { test, after, beforeEach } = require("node:test");
const assert = require("node:assert");
const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const Blog = require("../models/blog");
const helper = require("./test_helper");

const api = supertest(app);

beforeEach(async () => {
  await Blog.deleteMany({});
  await Blog.insertMany(helper.initialBlogs);
});

test("all blogs are returned", async () => {
  const res = await api.get("/api/blogs");
  assert.strictEqual(res.body.length, helper.initialBlogs.length);
});

test("unique identifier of blog is named id", async () => {
  const blogs = await api.get("/api/blogs");
  for (const blog of blogs.body) {
    assert.ok(blog.id);
    assert.ok(!blog._id);
  }
});

test("a valid blog can be added", async () => {
  const blog = {
    title: "Hassan CS Journey blog",
    author: "Hassan Siddig",
    url: "https://hshs-dev.github.io/cs2day/",
    likes: 1000,
  };

  await api
    .post("/api/blogs")
    .send(blog)
    .expect(201)
    .expect("Content-type", /application\/json/);

  const blogsAtEnd = await helper.blogsInDb();

  const titles = blogsAtEnd.map((blog) => blog.title);

  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1);
  assert(titles.includes("Hassan CS Journey blog"));
});

test("if blog doesn't have likes, default to zero", async () => {
  const blog = {
    title: "Hassan CS Journey blog",
    author: "Hassan Siddig",
    url: "https://hshs-dev.github.io/cs2day/",
  };

  await api
    .post("/api/blogs")
    .send(blog)
    .expect(201)
    .expect("Content-type", /application\/json/);

  const blogsAtEnd = await helper.blogsInDb();
  const blogWithZeroLike = blogsAtEnd.find(
    (blog) => blog.title === "Hassan CS Journey blog",
  );

  const titles = blogsAtEnd.map((blog) => blog.title);

  assert(blogWithZeroLike.likes === 0);
  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length + 1);
  assert(titles.includes("Hassan CS Journey blog"));
});

test("if blog is missing title, respond with 400", async () => {
  const blog = {
    author: "Hassan Siddig",
    url: "https://hshs-dev.github.io/cs2day/",
    likes: 10,
  };

  await api.post("/api/blogs").send(blog).expect(400);

  const blogsAtEnd = await helper.blogsInDb();

  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length);
});

test("if blog is missing url, respond with 400", async () => {
  const blog = {
    title: "Hassan CS Journey blog",
    author: "Hassan Siddig",
    likes: 10,
  };

  await api.post("/api/blogs").send(blog).expect(400);

  const blogsAtEnd = await helper.blogsInDb();

  assert.strictEqual(blogsAtEnd.length, helper.initialBlogs.length);
});

test("deleting a blog works as intended", async () => {
  const blogsAtStart = await helper.blogsInDb();
  const blogToDelete = blogsAtStart[0];

  await api.delete(`/api/blogs/${blogToDelete.id}`).expect(204);

  const blogsAtEnd = await helper.blogsInDb();
  const ids = blogsAtEnd.map((blog) => blog.id);

  assert(!ids.includes(blogToDelete.id));
  assert.strictEqual(blogsAtEnd.length, blogsAtStart.length - 1);
});

test("a blog can be modified", async () => {
  const blogsAtStart = await helper.blogsInDb();
  const blogToUpdate = blogsAtStart[0];
  blogToUpdate.author = "Yo mama";

  await api.put(`/api/blogs/${blogToUpdate.id}`).send(blogToUpdate).expect(200);

  const blogsAtEnd = await helper.blogsInDb();
  const authors = blogsAtEnd.map((blog) => blog.author);

  assert(authors.includes("Yo mama"));
  assert.strictEqual(blogsAtStart.length, blogsAtEnd.length);
});

after(async () => {
  await mongoose.connection.close();
});
