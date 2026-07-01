'use strict';

const { createCoreController } = require('@strapi/strapi').factories;
const { userHasPostAccess } = require('../../post/controllers/post');

module.exports = createCoreController('api::comment.comment', ({ strapi }) => ({
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const { post: postId, content } = ctx.request.body.data || {};
    if (!postId || !content) {
      return ctx.badRequest('Post and content are required');
    }

    const post = await strapi.entityService.findOne('api::post.post', postId, {
      populate: ['author'],
    });

    if (!post) return ctx.notFound('Post not found');

    const hasAccess = await userHasPostAccess(strapi, user.id, post);
    if (!hasAccess) {
      return ctx.forbidden('You do not have access to comment on this post');
    }

    const comment = await strapi.entityService.create('api::comment.comment', {
      data: {
        content,
        author: user.id,
        post: postId,
      },
      populate: {
        author: { fields: ['id', 'username'] },
      },
    });

    return { data: comment, meta: {} };
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const comment = await strapi.entityService.findOne('api::comment.comment', ctx.params.id, {
      populate: ['author'],
    });

    if (!comment) return ctx.notFound('Comment not found');
    if (comment.author?.id !== user.id) {
      return ctx.forbidden('You can only delete your own comments');
    }

    return super.delete(ctx);
  },
}));
