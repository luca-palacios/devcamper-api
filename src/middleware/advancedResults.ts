import type { RequestHandler } from "express";
import type { Model, PopulateOptions } from "mongoose";

// this is a middleware that makes filtering
// ?select=name,description
// ?averageCost[lt]=8000
const advancedResults =
  (model: Model<any>, populate?: PopulateOptions): RequestHandler =>
  async (req, res, next) => {
    // copy req.query
    let reqQuery = { ...req.query };

    // exclude custom parameters from url query that express cannot understand
    // they are processed seperately
    const removeFields = ["select", "sort", "limit", "page"];

    // loop over removeFields and delete them from queryReq
    removeFields.forEach((param) => delete reqQuery[param]);

    // able to take queries from the URL
    let queryStr = JSON.stringify(reqQuery);

    // replace gte, gt, lte, lt, in for &gte, $gt,...
    queryStr = queryStr.replace(
      /\b(gte|gt|lte|lt|in)\b/g,
      (match) => `$${match}`,
    );

    // main query to mongodb &
    // reverse populate with courses (already defined in bootcamp model)
    let query = model.find(JSON.parse(queryStr));

    // adding the 'select' query if there is 'select' (seperated by comma)
    if (req.query.select) {
      const fields = (req.query.select as string).split(",").join(" ");
      query = query.select(fields);
    }

    // adding the 'sort' query if there is 'query'
    if (req.query.sort) {
      const sortBy = req.query.sort;
      query = query.sort(sortBy as string);
    } else {
      query = query.sort("-createdAt");
    }

    // adding the pagination, processing 'limit' and 'page'
    // page is the 'page number' given in a query
    const page = Number(req.query.page) || 1;
    // limit is the 'number of pages' given in a query
    const limit = Number(req.query.limit) || 100;
    // skip is how many elements to skip in a database to start taking data
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await model.countDocuments();
    // adding the pagination to the whole query
    query = query.skip(startIndex).limit(limit);

    // adding the populate
    if (populate) {
      query = query.populate(populate);
    }

    // executing query
    const results = await query;

    // pagination result
    const pagination: {
      prev?: { page: number; limit: number };
      next?: { page: number; limit: number };
    } = {};

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit,
      };
    }

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit,
      };
    }

    // res.locals for custom properties, it includes typing
    res.locals.advancedResults = {
      success: true,
      count: results.length,
      pagination,
      data: results,
    };

    next();
  };

export default advancedResults;
