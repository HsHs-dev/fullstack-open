const Blog = require("../models/blog");

const initialBlogs = [
  {
    title: "Josh Comeau web blog",
    author: "Josh Comeau",
    url: "https://www.joshwcomeau.com/",
    likes: 5,
  },
  {
    title: "Fabien Sanglard",
    author: "Fabien Sanglard",
    url: "https://fabiensanglard.net/",
    likes: 11,
  },
];

const nonExistingId = async () => {
  const blog = new Blog({});
  await blog.save();
  await blog.deleteOne();

  return blog._id.toString();
};

const blogsInDb = async () => {
  const blogs = await Blog.find({});
  return blogs.map((blog) => blog.toJSON());
};

module.exports = {
  initialBlogs,
  nonExistingId,
  blogsInDb,
};
