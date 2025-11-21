/**
 * Migration to convert property images field from comma-separated string to array
 * This migration converts existing property images data from string format to array format
 */

module.exports = {
  async up(db) {
    // Find all properties with images field that is a string
    const properties = await db
      .collection('properties')
      .find({
        images: { $type: 'string', $ne: '' },
      })
      .toArray();

    // Convert each property's images field from string to array
    const updatePromises = properties.map(async (property) => {
      if (property.images && typeof property.images === 'string') {
        // Split comma-separated string into array and trim whitespace
        const imagesArray = property.images
          .split(',')
          .map((img) => img.trim())
          .filter((img) => img.length > 0);

        // Update the property with the new array format
        return db
          .collection('properties')
          .updateOne({ _id: property._id }, { $set: { images: imagesArray } });
      }
      return Promise.resolve();
    });

    await Promise.all(updatePromises);

    // Also ensure properties with empty string images get empty array
    await db
      .collection('properties')
      .updateMany({ images: '' }, { $set: { images: [] } });

    // Ensure properties without images field get empty array
    await db
      .collection('properties')
      .updateMany({ images: { $exists: false } }, { $set: { images: [] } });
  },

  async down(db) {
    // Find all properties with images field that is an array
    const properties = await db
      .collection('properties')
      .find({
        images: { $type: 'array' },
      })
      .toArray();

    // Convert each property's images field from array back to string
    const revertPromises = properties.map(async (property) => {
      if (Array.isArray(property.images)) {
        // Join array elements with comma
        const imagesString = property.images.join(',');

        // Update the property with the string format
        return db
          .collection('properties')
          .updateOne({ _id: property._id }, { $set: { images: imagesString } });
      }
      return Promise.resolve();
    });

    await Promise.all(revertPromises);
  },
};
