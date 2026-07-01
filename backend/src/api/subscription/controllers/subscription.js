'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::subscription.subscription', ({ strapi }) => ({
  async toggle(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const targetId = Number(ctx.params.userId);
    if (!targetId || targetId === user.id) {
      return ctx.badRequest('Cannot subscribe to yourself');
    }

    const targetUser = await strapi.entityService.findOne(
      'plugin::users-permissions.user',
      targetId
    );
    if (!targetUser) return ctx.notFound('User not found');

    const existing = await strapi.db.query('api::subscription.subscription').findOne({
      where: {
        subscriber: user.id,
        subscribed_to: targetId,
      },
    });

    if (existing) {
      await strapi.entityService.delete('api::subscription.subscription', existing.id);
      return { data: { subscribed: false, userId: targetId } };
    }

    await strapi.entityService.create('api::subscription.subscription', {
      data: {
        subscriber: user.id,
        subscribed_to: targetId,
      },
    });

    return { data: { subscribed: true, userId: targetId } };
  },

  async mySubscriptions(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const subscriptions = await strapi.db.query('api::subscription.subscription').findMany({
      where: { subscriber: user.id },
      populate: {
        subscribed_to: {
          select: ['id', 'username', 'bio'],
        },
      },
    });

    return {
      data: subscriptions.map((s) => s.subscribed_to),
    };
  },

  async check(ctx) {
    const user = ctx.state.user;
    if (!user) return ctx.unauthorized('Authentication required');

    const targetId = Number(ctx.params.userId);
    const existing = await strapi.db.query('api::subscription.subscription').findOne({
      where: {
        subscriber: user.id,
        subscribed_to: targetId,
      },
    });

    return { data: { subscribed: Boolean(existing) } };
  },
}));
