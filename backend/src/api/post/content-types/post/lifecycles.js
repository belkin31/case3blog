'use strict';

const { uniqueSlug } = require('../../../../utils/slug');

module.exports = {
  async beforeCreate(event) {
    const { data } = event.params;
    if (!data.slug && data.title) {
      data.slug = await uniqueSlug(strapi, 'api::post.post', data.title);
    }
  },

  async beforeUpdate(event) {
    const { data, where } = event.params;
    if (data.title && !data.slug) {
      data.slug = await uniqueSlug(strapi, 'api::post.post', data.title, where.id);
    }
  },
};
