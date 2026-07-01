'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::tag.tag', ({ strapi }) => ({
  async find(ctx) {
    const { tag } = ctx.query;
    if (tag) {
      ctx.query.filters = { ...(ctx.query.filters || {}), slug: tag };
    }
    return super.find(ctx);
  },

  async postsByTag(ctx) {
    const { slug } = ctx.params;
    const user = ctx.state.user;
    const { page = 1, pageSize = 10 } = ctx.query;
    const limit = Number(pageSize);
    const offset = (Number(page) - 1) * limit;

    const tag = await strapi.db.query('api::tag.tag').findOne({ where: { slug } });
    if (!tag) return ctx.notFound('Tag not found');

    const filters = {
      tags: { id: tag.id },
      publishedAt: { $notNull: true },
    };

    const [posts, total] = await Promise.all([
      strapi.entityService.findMany('api::post.post', {
        filters,
        populate: {
          author: { fields: ['id', 'username', 'bio'] },
          tags: { fields: ['id', 'name', 'slug'] },
        },
        sort: { publishedAt: 'desc' },
        start: offset,
        limit,
      }),
      strapi.db.query('api::post.post').count({ where: filters }),
    ]);

    const sanitized = await Promise.all(
      posts.map((post) => {
        if (post.visibility === 'public' || post.author?.id === user?.id) {
          return post;
        }
        return {
          id: post.id,
          title: post.title,
          slug: post.slug,
          excerpt: post.excerpt,
          visibility: post.visibility,
          publishedAt: post.publishedAt,
          author: post.author,
          tags: post.tags,
          restricted: true,
        };
      })
    );

    return {
      data: sanitized,
      meta: {
        tag,
        pagination: {
          page: Number(page),
          pageSize: limit,
          pageCount: Math.ceil(total / limit),
          total,
        },
      },
    };
  },
}));
