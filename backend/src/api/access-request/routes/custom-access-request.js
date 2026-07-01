module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/access-requests/request',
      handler: 'access-request.requestAccess',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/access-requests/incoming',
      handler: 'access-request.incoming',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'PUT',
      path: '/access-requests/:id/approve',
      handler: 'access-request.approve',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'PUT',
      path: '/access-requests/:id/reject',
      handler: 'access-request.reject',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/access-requests/status/:postId',
      handler: 'access-request.status',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};
