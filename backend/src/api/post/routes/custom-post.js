module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/posts/feed',
      handler: 'post.feed',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/posts/public',
      handler: 'post.publicPosts',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/posts/my',
      handler: 'post.myPosts',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};
