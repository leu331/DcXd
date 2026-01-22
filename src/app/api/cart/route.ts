import { NextResponse } from "next/server";
import { initializeDatabase } from "../../../../utils/sqlite/sqliteService";
import {
  createCartItem,
  getCart,
  updateCartItem,
  deleteCartItem,
} from "../../../../utils/sqlite/inMemoryService";

initializeDatabase().catch((error) =>
  console.error("Failed to initialize SQLite:", error)
);

export async function GET() {
  try {
    const cart = await getCart();
    return NextResponse.json(cart);
  } catch {
    return NextResponse.json(
      { error: "Failed to fetch cart" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, name, imageUrl, price, quantity } = body;
    await createCartItem(productId, name, imageUrl, price, quantity);
    return NextResponse.json({ success: true }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add item to cart" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const { productId, quantity } = body;
    await updateCartItem(productId, quantity);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to update cart item" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const body = await req.json();
    const { productId } = body;
    await deleteCartItem(productId);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete cart item" },
      { status: 500 }
    );
  }
}
