import assert from "node:assert/strict";
import test from "node:test";
import {
  favoriteSnapshot,
  MAX_FAVORITES,
  parseFavorites,
  toggleFavoriteList,
} from "../src/features/favorites/favorites-storage.js";
const product = {
  id: "product-1",
  name: "Harvest",
  saleMethod: "fixed",
  fixedPrice: "15",
  unit: "kg",
  quantity: 5,
  media: [{ url: "https://example.com/photo.jpg", mediaType: "image" }],
};

test("saving and removing a favorite toggles by product ID", () => {
  const saved = toggleFavoriteList([], product);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].price, 15);
  assert.deepEqual(
    toggleFavoriteList(saved, { ...product, name: "Updated name" }),
    [],
  );
});
test("saved products survive JSON storage without losing price or image", () => {
  const saved = toggleFavoriteList([], product);
  assert.deepEqual(parseFavorites(JSON.stringify(saved)), saved);
});
test("only public display data is retained", () => {
  const saved = favoriteSnapshot({
    ...product,
    driverName: "Private",
    driverPhone: "123",
    merchantId: "secret",
    payment: { token: "secret" },
  });
  for (const key of [
    "driverName",
    "driverPhone",
    "merchantId",
    "payment",
    "media",
  ])
    assert.equal(saved[key], undefined);
});
test("corrupt storage and duplicate entries recover safely", () => {
  for (const raw of [null, "broken", "{}", JSON.stringify([null, 4, {}])])
    assert.deepEqual(parseFavorites(raw), []);
  assert.equal(parseFavorites(JSON.stringify([product, product])).length, 1);
});
test("auction snapshots use the highest bid and fall back to starting price", () => {
  assert.equal(
    favoriteSnapshot({
      ...product,
      saleMethod: "AUCTION",
      currentBid: "30",
      auctionStartPrice: 20,
    }).price,
    30,
  );
  assert.equal(
    favoriteSnapshot({
      ...product,
      saleMethod: "auction",
      auctionStartPrice: 20,
    }).price,
    20,
  );
});
test("unsafe image protocols are excluded from restored favorites", () => {
  assert.equal(
    favoriteSnapshot({ ...product, image: "javascript:alert(1)" }).image,
    null,
  );
  assert.equal(
    favoriteSnapshot({ ...product, image: "data:text/html,unsafe" }).image,
    null,
  );
});
test("the storage limit still permits removing an existing product", () => {
  const items = Array.from({ length: MAX_FAVORITES }, (_, i) =>
    favoriteSnapshot({ ...product, id: String(i) }),
  );
  assert.throws(() => toggleFavoriteList(items, product), /limit/);
  assert.equal(
    toggleFavoriteList(items, { ...product, id: "0" }).length,
    MAX_FAVORITES - 1,
  );
});
