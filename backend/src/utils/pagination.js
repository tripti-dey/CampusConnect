function fail(message) {
    const error = new Error(message);
    error.statusCode = 400;
    throw error;
}

export function getPagination(query) {

    const enabled =
        query.page !== undefined ||
        query.limit !== undefined;

    const page = Number(query.page ?? 1);
    const limit = Number(query.limit ?? 20);

    if (
        !Number.isSafeInteger(page) ||
        page < 1 ||
        page > 100000
    ) {
        fail("Invalid page number");
    }

    if (
        !Number.isSafeInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        fail("Limit must be between 1 and 100");
    }

    return {
        enabled,
        page,
        limit,
        skip: (page - 1) * limit
    };
}

export async function paginate(
    model,
    options,
    query,
    formatter = item => item
) {
    const pagination = getPagination(query);

    const [records, total] = await Promise.all([
        model.findMany({
            ...options,
            ...(pagination.enabled ? {
                skip: pagination.skip,
                take: pagination.limit
            } : {})
        }),

        model.count({
            where: options.where || {}
        })
    ]);

    return {
        count: records.length,
        data: records.map(formatter),
        pagination: {
            page: pagination.enabled ? pagination.page : 1,
            limit: pagination.enabled ? pagination.limit : total,
            total,
            totalPages: pagination.enabled
                ? Math.ceil(total / pagination.limit)
                : total ? 1 : 0,
            hasNext: pagination.enabled &&
                pagination.page * pagination.limit < total,
            hasPrevious: pagination.enabled &&
                pagination.page > 1
        }
    };
}

export function getSorting(
    query,
    allowed,
    defaultField = "id",
    defaultOrder = "desc"
) {
    const sortBy = query.sortBy ?? defaultField;
    const order = query.order ?? defaultOrder;

    if (!allowed.includes(sortBy)) {
        fail("Invalid sorting field");
    }

    if (!["asc", "desc"].includes(order)) {
        fail("Order must be asc or desc");
    }

    return sortBy === "id"
        ? [{ id: order }]
        : [{ [sortBy]: order }, { id: "asc" }];
}