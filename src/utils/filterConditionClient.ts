/**
 * @param {Object} filterParams
 * @param {string} [sortBy]
 * @param {string} [order]
 * @returns {Object}
 */
export const createFilterConditions = (
  filterParams: Record<string, any>,
  sortBy?: string,
  order?: string
): { filterConditions: Record<string, any>; sortOptions: Record<string, any> } => {
  const filterConditions: Record<string, any> = {};
  Object.entries(filterParams).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (key === 'archived' && typeof value === 'boolean') {
        if (value === true) {
          filterConditions[key] = { $in: [true, false] };
        } else if (value === false) {
          filterConditions[key] = false;
        }
      } else if (typeof value === 'string') {
        filterConditions[key] = { $regex: value, $options: 'i' };
      } else {
        filterConditions[key] = value;
      }
    }
  });

  const sortOptions = sortBy
    ? {
        sortBy: `${sortBy}:${order}`,
      }
    : {};

  return { filterConditions, sortOptions };
};
