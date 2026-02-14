import fs from "fs/promises";
import path from "path";

export default class CartManager {
  constructor(filePath) {
    this.filePath = filePath;
  }

  async #readFile() {
    try {
      const data = await fs.readFile(this.filePath, "utf-8");
      return JSON.parse(data || "[]");
    } catch (err) {
      if (err.code === "ENOENT") return [];
      throw err;
    }
  }

  async #writeFile(data) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    await fs.writeFile(this.filePath, JSON.stringify(data, null, 2));
  }

  async createCart() {
    const carts = await this.#readFile();
    const newId =
      carts.length === 0 ? 1 : Math.max(...carts.map((c) => Number(c.id))) + 1;

    const newCart = { id: newId, products: [] };
    carts.push(newCart);

    await this.#writeFile(carts);
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.#readFile();
    return carts.find((c) => String(c.id) === String(id)) || null;
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.#readFile();
    const cartIndex = carts.findIndex((c) => String(c.id) === String(cartId));
    if (cartIndex === -1) return null;

    const cart = carts[cartIndex];

    const itemIndex = cart.products.findIndex(
      (item) => String(item.product) === String(productId)
    );

    if (itemIndex === -1) {
      cart.products.push({ product: productId, quantity: 1 });
    } else {
      cart.products[itemIndex].quantity += 1;
    }

    carts[cartIndex] = cart;
    await this.#writeFile(carts);
    return cart;
  }
}
