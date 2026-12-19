export const PRODUCT_DRAFT_VERSION = 1;
export const MAX_PRODUCT_MEDIA = 10;
export const MAX_MEDIA_BYTES = 5 * 1024 * 1024;
export const INITIAL_PRODUCT = {
  farmId: "",
  categoryId: "",
  name: "",
  description: "",
  quantity: "",
  unit: "kg",
  saleMethod: "fixed",
  price: "",
  duration: "24",
  deliveryMethod: "from_farm",
  driverName: "",
  driverPhone: "",
};
export const productDraftKey = (userId) => `mahaseel-product-draft:${userId}`;

export function parseProductDraft(raw) {
  try {
    const draft = JSON.parse(raw);
    if (
      draft?.version !== PRODUCT_DRAFT_VERSION ||
      !draft.values ||
      typeof draft.values !== "object"
    )
      return null;
    const values = { ...INITIAL_PRODUCT };
    for (const key of Object.keys(values)) {
      if (typeof draft.values[key] === "string")
        values[key] = draft.values[key].slice(
          0,
          key === "description" ? 10000 : 500,
        );
    }
    if (!["fixed", "auction"].includes(values.saleMethod))
      values.saleMethod = "fixed";
    if (!["from_farm", "driver"].includes(values.deliveryMethod))
      values.deliveryMethod = "from_farm";
    if (!["kg", "ton", "head", "box", "piece"].includes(values.unit))
      values.unit = "kg";
    return {
      values,
      step: Number.isInteger(draft.step)
        ? Math.min(3, Math.max(0, draft.step))
        : 0,
    };
  } catch {
    return null;
  }
}

export function validateProduct(values, approvedIds) {
  const errors = {};
  if (!values.farmId || !approvedIds.includes(values.farmId))
    errors.farmId = "errFarm";
  if (!values.name.trim() || values.name.length > 200) errors.name = "errName";
  if (!Number.isFinite(Number(values.quantity)) || Number(values.quantity) <= 0)
    errors.quantity = "errQty";
  if (!Number.isFinite(Number(values.price)) || Number(values.price) <= 0)
    errors.price = "errPrice";
  if (values.saleMethod === "auction") {
    const hours = Number(values.duration);
    if (!Number.isInteger(hours) || hours < 1) errors.duration = "errDuration";
    else if (hours > 720) errors.duration = "errDurationMax";
  }
  return errors;
}

export const PRODUCT_STEP_FIELDS = [
  ["farmId", "name"],
  ["quantity", "price", "duration"],
  [],
  [],
];
export function firstInvalidProductStep(errors) {
  return PRODUCT_STEP_FIELDS.findIndex((keys) =>
    keys.some((key) => errors[key]),
  );
}

export function buildProductPayload(values, now = Date.now()) {
  const price = Number(values.price);
  return {
    farmId: values.farmId,
    categoryId: values.categoryId || undefined,
    name: values.name.trim(),
    description: values.description.trim() || undefined,
    quantity: Number(values.quantity),
    unit: values.unit,
    saleMethod: values.saleMethod,
    deliveryMethod: values.deliveryMethod,
    driverName:
      values.deliveryMethod === "driver"
        ? values.driverName.trim() || undefined
        : undefined,
    driverPhone:
      values.deliveryMethod === "driver"
        ? values.driverPhone.trim() || undefined
        : undefined,
    ...(values.saleMethod === "auction"
      ? {
          auctionStartPrice: price,
          auctionDurationHours: Number(values.duration),
          auctionEndAt: new Date(
            now + Number(values.duration) * 3600000,
          ).toISOString(),
        }
      : { fixedPrice: price }),
  };
}
