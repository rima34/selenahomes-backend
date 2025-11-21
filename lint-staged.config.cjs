module.exports = {
  '*.{js,ts}': ['eslint --fix', 'eslint'],
  '**/*.ts': () => 'yarn run check-types',
  '*.{js,ts,json,yaml}': ['prettier --write'],
};
