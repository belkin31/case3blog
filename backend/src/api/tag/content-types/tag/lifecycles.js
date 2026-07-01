'use strict';

const { uniqueSlug } = require('../../../../utils/slug');

module.exports = {
  async beforeCreate(event) {
    const { data } = event.params;
    if (!data.slug && data.name) {
      data.slug = await uniqueSlug(strapi, 'api::tag.tag', data.name);
    }
  },
};
