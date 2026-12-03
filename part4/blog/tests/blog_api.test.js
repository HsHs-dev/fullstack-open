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
    console.log(blog);
    assert.ok(blog.id);
    assert.ok(!blog._id);
  }
});

after(async () => {
  await mongoose.connection.close();
});
