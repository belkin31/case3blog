module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/subscriptions/toggle/:userId',
      handler: 'subscription.toggle',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/subscriptions/my',
      handler: 'subscription.mySubscriptions',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/subscriptions/check/:userId',
      handler: 'subscription.check',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};
