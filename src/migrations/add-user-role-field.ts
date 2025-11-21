/**
 * Migration to add role field to existing users
 * This migration adds the role field with a default value for existing users
 */

module.exports = {
  async up(db) {
    try {
      // Update all existing users without a role to have the USER role
      const result = await db
        .collection('users')
        .updateMany({ role: { $exists: false } }, { $set: { role: 'user' } });
      // eslint-disable-next-line no-console
      console.log(`Migration applied: ${result.modifiedCount} users updated.`);
      // eslint-disable-next-line no-console
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error in migration:', error);
      throw error;
    }
  },

  async down(db) {
    try {
      // Remove the role field from all users
      const result = await db.collection('users').updateMany({}, { $unset: { role: 1 } });
      // eslint-disable-next-line no-console
      console.log(`Rollback applied: ${result.modifiedCount} users updated.`);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error in rollback:', error);
      throw error;
    }
  },
};
