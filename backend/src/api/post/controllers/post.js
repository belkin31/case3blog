'use strict';

const { createCoreController } = require('@strapi/strapi').factories;
const { uniqueSlug } = require('../../../utils/slug');

const POST_POPULATE = {
  author: { fields: ['id', 'username', 'bio'] },
  tags: { fields: ['id', 'name', 'slug'] },
  comments: {
    populate: {
      author: { fields: ['id', 'username'] },
    },
  },
};

async function userHasPostAccess(strapi, userId, post) {
  if (!post) return false;
  if (post.author?.id === userId) return true;
  if (post.visibility === 'public') return true;
  if (!userId) return false;

  const approved = await strapi.db.query('api::access-request.access-request').findOne({
    where: {
      user: userId,
      post: post.id,
      status: 'approved',
    },
  });

  return Boolean(approved);
}

async function sanitizePostForUser(strapi, post, userId) {
  const hasAccess = await userHasPostAccess(strapi, userId, post);
  if (hasAccess) return post;

  return {
    id: post.id,
    title: post.title,
    slug: post.slug,
    excerpt: post.excerpt,
    visibility: post.visibility,
    publishedAt: post.publishedAt,
    createdAt: post.createdAt,
    author: post.author,
    tags: post.tags,
    content: null,
    restricted: true,
  };
}

module.exports = createCoreController('api::post.post', ({ strapi }) => ({
  async find(ctx) {
    const user = ctx.state.user;
    const { data, meta } = await super.find(ctx);

    const sanitized = await Promise.all(
      (data || []).map((post) => sanitizePostForUser(strapi, post, user?.id))
    );

    return { data: sanitized, meta };
  },

  async findOne(ctx) {
    const user = ctx.state.user;
    const post = await strapi.entityService.findOne('api::post.post', ctx.params.id, {
      populate: POST_POPULATE,
    });

    if (!post) return ctx.notFound('Post not found');

    const hasAccess = await userHasPostAccess(strapi, user?.id, post);
    if (!hasAccess) {
      return {
        data: await sanitizePostForUser(strapi, post, user?.id),
        meta: {},
      };
    }

    return { data: post, meta: {} };
  },

  async create(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const input = ctx.request.body.data || {};

    if (!input.slug && input.title) {
      input.slug = await uniqueSlug(strapi, 'api::post.post', input.title);
    }

    const post = await strapi.entityService.create('api::post.post', {
      data: {
        title: input.title,
        content: input.content,
        excerpt: input.excerpt || '',
        visibility: input.visibility || 'public',
        slug: input.slug,
        tags: input.tags || [],
        author: user.id,
        publishedAt: input.publishedAt || new Date().toISOString(),
      },
      populate: POST_POPULATE,
    });

    return { data: post, meta: {} };
  },

  async update(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const postId = ctx.params.id;
    const existing = await strapi.entityService.findOne('api::post.post', postId, {
      populate: ['author'],
    });

    if (!existing) return ctx.notFound('Post not found');
    if (existing.author?.id !== user.id) {
      return ctx.forbidden('You can only edit your own posts');
    }

    return super.update(ctx);
  },

  async delete(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const postId = ctx.params.id;
    const existing = await strapi.entityService.findOne('api::post.post', postId, {
      populate: ['author'],
    });

    if (!existing) return ctx.notFound('Post not found');
    if (existing.author?.id !== user.id) {
      return ctx.forbidden('You can only delete your own posts');
    }

    return super.delete(ctx);
  },

  async feed(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const subscriptions = await strapi.db.query('api::subscription.subscription').findMany({
      where: { subscriber: user.id },
      populate: ['subscribed_to'],
    });

    const authorIds = subscriptions.map((s) => s.subscribed_to.id);
    if (authorIds.length === 0) {
      return { data: [], meta: { pagination: { total: 0 } } };
    }

    const { page = 1, pageSize = 10 } = ctx.query.pagination || {};
    const limit = Number(pageSize);
    const offset = (Number(page) - 1) * limit;

    const [posts, total] = await Promise.all([
      strapi.entityService.findMany('api::post.post', {
        filters: {
          author: { id: { $in: authorIds } },
          publishedAt: { $notNull: true },
        },
        populate: POST_POPULATE,
        sort: { publishedAt: 'desc' },
        start: offset,
        limit,
      }),
      strapi.db.query('api::post.post').count({
        where: {
          author: { id: { $in: authorIds } },
          publishedAt: { $notNull: true },
        },
      }),
    ]);

    const sanitized = await Promise.all(
      posts.map((post) => sanitizePostForUser(strapi, post, user.id))
    );

    return {
      data: sanitized,
      meta: {
        pagination: {
          page: Number(page),
          pageSize: limit,
          pageCount: Math.ceil(total / limit),
          total,
        },
      },
    };
  },

  async publicPosts(ctx) {
    const user = ctx.state.user;
    const { page = 1, pageSize = 10, tag } = ctx.query;
    const limit = Number(pageSize);
    const offset = (Number(page) - 1) * limit;

    const filters = {
      visibility: 'public',
      publishedAt: { $notNull: true },
    };

    if (tag) {
      filters.tags = { slug: tag };
    }

    const [posts, total] = await Promise.all([
      strapi.entityService.findMany('api::post.post', {
        filters,
        populate: POST_POPULATE,
        sort: { publishedAt: 'desc' },
        start: offset,
        limit,
      }),
      strapi.db.query('api::post.post').count({ where: filters }),
    ]);

    const sanitized = await Promise.all(
      posts.map((post) => sanitizePostForUser(strapi, post, user?.id))
    );

    return {
      data: sanitized,
      meta: {
        pagination: {
          page: Number(page),
          pageSize: limit,
          pageCount: Math.ceil(total / limit),
          total,
        },
      },
    };
  },

  async myPosts(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const { page = 1, pageSize = 10 } = ctx.query;
    const limit = Number(pageSize);
    const offset = (Number(page) - 1) * limit;

    const [posts, total] = await Promise.all([
      strapi.entityService.findMany('api::post.post', {
        filters: { author: user.id },
        populate: POST_POPULATE,
        sort: { publishedAt: 'desc' },
        start: offset,
        limit,
      }),
      strapi.db.query('api::post.post').count({ where: { author: user.id } }),
    ]);

    return {
      data: posts,
      meta: {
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

module.exports.userHasPostAccess = userHasPostAccess;
