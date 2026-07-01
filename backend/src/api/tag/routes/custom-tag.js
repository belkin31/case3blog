module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/tags/:slug/posts',
      handler: 'tag.postsByTag',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};
