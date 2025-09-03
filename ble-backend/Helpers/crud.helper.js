/**
 * Remove specified keys from the given data object or array, and transform it according to the specified children keys.
 * @param {array} keys - Array of keys to be removed from the data.
 * @param {object|array} data - Data object or array to be processed.
 * @param {array} children - Array of keys representing children keys for recursive processing.
 * @returns {object|array} - Transformed data object or array with specified keys removed.
 */
function removeKeys(keys, data, children = []) {
  if (!data) {
    return data;
  }

  if (data instanceof Array) {
    return data.map((item) => removeKeys(keys, item, children));
  }
  try {
    const { _id, ...rest } = data;
    const newData = { id: _id, ...rest };

    for (const key of keys) {
      delete newData[key];
    }

    for (const childKey of children) {
      if (childKey in newData) {
        newData[childKey] = removeKeys(keys, newData[childKey]);
      }
    }
    return newData;
  } catch (error) {
    console.log(error);
    return {};
  }
}

/**
 * @description finds if the provided query data is unique
 * @param model {object} - mongoose user model
 * @param email {string} - email provided by user
 * @returns {object}- error object/true
 */
async function isUnique(Model, data, type = "Data") {
  return new Promise(async (resolve, reject) => {
    try {
      const count = await Model.count(data);
      if (count > 0) {
        let error = new Error(`${type} already exists`);
        error.name = "NON_UNIQUE";
        error.resCode = 400;
        reject(error);
      }
      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
}

async function getCount(Model, query = {}) {
  try {
    const count = await Model.count(query);
    return count;
  } catch (error) {
    return error;
  }
}
/**
 * @description creates a document based on model and data
 * @param model { Model } - mongoose model
 * @param data {object} - data object that to be created
 * @returns {object} - data array or error
 */
async function create(Model, data) {
  return new Promise(async (resolve, reject) => {
    try {
      const dataModel = new Model(data);
      let savedData = await dataModel.save();
      savedData = removeKeys(["_id", "__v"], savedData.toObject());
      resolve(savedData);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * @description reads data based on query and model
 * @param Model mongoose model
 * @param query object: data query eg: { email: user@email.com}
 * @param pagination optional: object: { skip: 20, limit: 20 }
 * @param exclude optional: object: { password: 0, __v: 0 }
 * @returns  object: { data: array of objects || error: object }
 */

async function read(
  Model,
  query,
  pagination = {},
  exclude = {},
  sort = { _id: -1 }
) {
  return new Promise(async (resolve, reject) => {
    try {
      let data = await Model.find(query, exclude)
        .limit(pagination?.limit)
        .skip(pagination?.skip || 0)
        .sort(sort)
        .lean();
      data = removeKeys(["_id", "__v"], data);
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * @description reads data based on query and model
 * @param Model mongoose model
 * @param query object: data query eg: { email: user@email.com}
 * @param exclude optional: object: { password: 0, __v: 0 }
 * @param sort optional: object: { createAt: -1 }
 * @returns  object: { data: array of objects || error: object }
 */
async function readOne(Model, query, exclude = {}, sort = { _id: -1 }) {
  return new Promise(async (resolve, reject) => {
    try {
      let data = await Model.findOne(query, exclude).sort(sort).lean();
      // if (!(Object.keys(data)).length) resolve({});
      if (data) data = removeKeys(["_id", "__v"], data);

      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * @description updates data based on query and model
 * @param Model mongoose model
 * @param data object: {query: { field_to_match: value }, data: { field_to_update: value, ... }}
 * @returns  object: { boolean || error: object }
 */
async function update(Model, data) {
  return new Promise(async (resolve, reject) => {
    try {
      await Model.findByIdAndUpdate(data.query._id, data.data);
      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
}

async function updateMany(Model, data) {
  return new Promise(async (resolve, reject) => {
    try {
      await Model.updateMany(data.query, data.data);
      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * @description deletes data based on query and model
 * @param Model mongoose model
 * @param data object: { field_to_match: value }
 * @returns  object: { boolean || error: object }
 */
async function remove(Model, data) {
  return new Promise(async (resolve, reject) => {
    try {
      await Model.deleteOne(data);
      resolve(true);
    } catch (error) {
      reject(error);
    }
  });
}

async function aggregation(Model, pipeline) {
  return new Promise(async (resolve, reject) => {
    try {
      let data = await Model.aggregate(pipeline);
      data = removeKeys(["_id", "__v"], data);
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
}

/**
 * @description reads data based on query and model with population
 * @param Model mongoose model
 * @param query object: data query eg: {queryString: { email: user@email.com }, popString: key, queryExclude: { key: 0 || 1 }, popExclude: { key: 1 || 0} }
 * @param pagination optional: object: { skip: 20, limit: 20 }
 * @returns  object: { data: array of objects || error: object }
 */

async function population(Model, query, pagination = {}, sort = { _id: -1 }) {
  return new Promise(async (resolve, reject) => {
    try {
      let data = await Model.find(query.queryString, query?.queryExclude || {})
        .populate(query.popString || "", query?.popExclude || {})
        .populate(query.nestedPop || "")
        .limit(pagination?.limit)
        .skip(pagination?.skip || 0)
        .sort(sort)
        .lean();

      let removeChildren = query?.popString ? query.popString.split(" ") : [];
      data = removeKeys(["_id", "__v"], data, removeChildren);
      resolve(data);
    } catch (error) {
      reject(error);
    }
  });
}

async function findDetails(Model, query) {
  return new Promise(async (resolve, reject) => {
    try {
      const data = await Model.find(
        query?.queryString,
        query?.queryExclude || {}
      );
      resolve(data);
    } catch (error) {
      const newErr = new Error("Unable to get details");
      newErr.error = error;
      newErr.code = 401;
      reject(newErr);
    }
  });
}

module.exports = {
  isUnique,
  getCount,
  read,
  readOne,
  create,
  update,
  updateMany,
  remove,
  aggregation,
  population,
  findDetails,
};
