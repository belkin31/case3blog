'use strict';

const PUBLIC_ACTIONS = [
  'plugin::users-permissions.auth.callback',
  'plugin::users-permissions.auth.connect',
  'plugin::users-permissions.auth.register',
  'plugin::users-permissions.auth.emailConfirmation',
  'plugin::users-permissions.auth.forgotPassword',
  'plugin::users-permissions.auth.resetPassword',
  'api::post.post.find',
  'api::post.post.findOne',
  'api::post.post.publicPosts',
  'api::tag.tag.find',
  'api::tag.tag.findOne',
  'api::tag.tag.postsByTag',
  'api::comment.comment.find',
  'api::comment.comment.findOne',
];

const AUTH_ACTIONS = [
  'plugin::users-permissions.user.me',
  'plugin::users-permissions.auth.changePassword',
  'api::post.post.create',
  'api::post.post.update',
  'api::post.post.delete',
  'api::post.post.feed',
  'api::post.post.myPosts',
  'api::tag.tag.create',
  'api::comment.comment.create',
  'api::comment.comment.delete',
  'api::subscription.subscription.find',
  'api::subscription.subscription.findOne',
  'api::subscription.subscription.create',
  'api::subscription.subscription.delete',
  'api::subscription.subscription.toggle',
  'api::subscription.subscription.mySubscriptions',
  'api::subscription.subscription.check',
  'api::access-request.access-request.find',
  'api::access-request.access-request.findOne',
  'api::access-request.access-request.create',
  'api::access-request.access-request.update',
  'api::access-request.access-request.delete',
  'api::access-request.access-request.requestAccess',
  'api::access-request.access-request.incoming',
  'api::access-request.access-request.approve',
  'api::access-request.access-request.reject',
  'api::access-request.access-request.status',
];

async function ensurePermissions(strapi, roleType, actions) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({
    where: { type: roleType },
  });

  if (!role) return 0;

  let created = 0;

  for (const action of actions) {
    const existing = await strapi.db.query('plugin::users-permissions.permission').findOne({
      where: { role: role.id, action },
    });

    if (!existing) {
      await strapi.db.query('plugin::users-permissions.permission').create({
        data: { action, role: role.id },
      });
      created += 1;
    }
  }

  return created;
}

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    try {
      const publicCount = await ensurePermissions(strapi, 'public', PUBLIC_ACTIONS);
      const authCount = await ensurePermissions(strapi, 'authenticated', [
        ...new Set([...PUBLIC_ACTIONS, ...AUTH_ACTIONS]),
      ]);
      strapi.log.info(
        `Blog API permissions configured (public: +${publicCount}, authenticated: +${authCount})`
      );
    } catch (error) {
      strapi.log.warn(`Could not auto-configure permissions: ${error.message}`);
    }
  },
};
