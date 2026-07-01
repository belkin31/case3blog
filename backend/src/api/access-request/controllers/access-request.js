'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::access-request.access-request', ({ strapi }) => ({
  async requestAccess(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const { post: postId, message } = ctx.request.body.data || {};
    if (!postId) return ctx.badRequest('Post is required');

    const post = await strapi.entityService.findOne('api::post.post', postId, {
      populate: ['author'],
    });

    if (!post) return ctx.notFound('Post not found');
    if (post.visibility !== 'request_only') {
      return ctx.badRequest('This post does not require access request');
    }
    if (post.author?.id === user.id) {
      return ctx.badRequest('You are the author of this post');
    }

    const existing = await strapi.db.query('api::access-request.access-request').findOne({
      where: { user: user.id, post: postId },
    });

    if (existing) {
      return { data: existing };
    }

    const request = await strapi.entityService.create('api::access-request.access-request', {
      data: {
        user: user.id,
        post: postId,
        message: message || '',
        status: 'pending',
      },
      populate: {
        user: { fields: ['id', 'username'] },
        post: { fields: ['id', 'title'] },
      },
    });

    return { data: request };
  },

  async incoming(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const requests = await strapi.db.query('api::access-request.access-request').findMany({
      where: {
        post: { author: user.id },
        status: 'pending',
      },
      populate: {
        user: { fields: ['id', 'username', 'email'] },
        post: { fields: ['id', 'title', 'slug'] },
      },
      orderBy: { createdAt: 'desc' },
    });

    return { data: requests };
  },

  async approve(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const request = await strapi.entityService.findOne(
      'api::access-request.access-request',
      ctx.params.id,
      { populate: { post: { populate: ['author'] } } }
    );

    if (!request) return ctx.notFound('Request not found');
    if (request.post?.author?.id !== user.id) {
      return ctx.forbidden('Only the post author can approve requests');
    }

    const updated = await strapi.entityService.update(
      'api::access-request.access-request',
      request.id,
      { data: { status: 'approved' } }
    );

    return { data: updated };
  },

  async reject(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const request = await strapi.entityService.findOne(
      'api::access-request.access-request',
      ctx.params.id,
      { populate: { post: { populate: ['author'] } } }
    );

    if (!request) return ctx.notFound('Request not found');
    if (request.post?.author?.id !== user.id) {
      return ctx.forbidden('Only the post author can reject requests');
    }

    const updated = await strapi.entityService.update(
      'api::access-request.access-request',
      request.id,
      { data: { status: 'rejected' } }
    );

    return { data: updated };
  },

  async status(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const postId = Number(ctx.params.postId);
    const request = await strapi.db.query('api::access-request.access-request').findOne({
      where: { user: user.id, post: postId },
    });

    return { data: { status: request?.status || null } };
  },
}));
