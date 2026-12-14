const productList = document.querySelector("#product-list");
const cartCount = document.querySelector(".cart-count");
const cartLink = document.querySelector(".cart-link");
const numberFormat = new Intl.NumberFormat("ko-KR");
const productImages = {
  P01: "./images/mug_photo.png",
  P02: "./images/pouch_photo.png",
  P03: "./images/note_photo.png",
};

try {
  const response = await fetch("./products.json");

  if (!response.ok) {
    throw new Error(`상품 정보를 불러오지 못했습니다. (${response.status})`);
  }

  const products = await response.json();

  if (!Array.isArray(products)) {
    throw new Error("상품 정보의 형식이 올바르지 않습니다.");
  }

  productList.replaceChildren();

  for (const product of products) {
    const card = document.createElement("article");
    card.className = "product-card";

    const artwork = document.createElement("div");
    artwork.className = "product-art";
    artwork.dataset.product = product.id;

    const image = document.createElement("img");
    image.className = "product-image";
    image.src = productImages[product.id];
    image.alt = `${product.name} 상품 사진`;
    artwork.append(image);

    const info = document.createElement("div");
    info.className = "product-info";

    const details = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = `${numberFormat.format(product.price)}원`;
    details.append(name, price);

    const addButton = document.createElement("button");
    addButton.className = "add-to-cart";
    addButton.type = "button";
    addButton.textContent = "+";
    addButton.setAttribute("aria-label", `${product.name} 장바구니에 담기`);
    addButton.addEventListener("click", () => {
      const count = Number(cartCount.textContent) + 1;
      cartCount.textContent = String(count);
      cartLink.setAttribute("aria-label", `장바구니, ${count}개`);
    });

    info.append(details, addButton);
    card.append(artwork, info);
    productList.append(card);
  }
} catch (error) {
  console.error(error);
  const message = document.createElement("p");
  message.className = "error-message";
  message.textContent = "상품을 불러오지 못했어요. 잠시 후 다시 확인해 주세요.";
  productList.replaceChildren(message);
}
