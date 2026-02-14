import fs from "fs/promises";
import path from "path";

export default class ProductManager {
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

  async getProducts() {
    return await this.#readFile();
  }

  async getProductById(id) {
    const products = await this.#readFile();
    return products.find((p) => String(p.id) === String(id)) || null;
  }

  async addProduct(product) {
    const required = [
      "title","description","code","price","status","stock","category","thumbnails",
    ];

    for (const f of required) {
      if (product[f] === undefined) {
        throw new Error(`Campo requerido faltante: ${f}`);
      }
    }

    const products = await this.#readFile();

    if (products.some((p) => p.code === product.code)) {
      throw new Error("El campo code ya existe");
    }

    const newId =
      products.length === 0
        ? 1
        : Math.max(...products.map((p) => Number(p.id))) + 1;

    const newProduct = {
      id: newId,
      ...product,
      thumbnails: Array.isArray(product.thumbnails) ? product.thumbnails : [],
    };

    products.push(newProduct);
    await this.#writeFile(products);
    return newProduct;
  }

  async updateProduct(id, update) {
    const products = await this.#readFile();
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) return null;

    const { id: _ignored, ...safeUpdate } = update;

    products[index] = { ...products[index], ...safeUpdate };
    await this.#writeFile(products);
    return products[index];
  }

  async deleteProduct(id) {
    const products = await this.#readFile();
    const index = products.findIndex((p) => String(p.id) === String(id));
    if (index === -1) return false;

    products.splice(index, 1);
    await this.#writeFile(products);
    return true;
  }
}
