import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../utils/AxiosConfig";
import "./AIChatAssistant.css";

const initialMessage = {
  sender: "ai",
  text: "Hi! Welcome to ShopUs. 👋 I'm your AI shopping assistant. How can I help you today?",
  time: new Date(),
};

const fallbackImage =
  "https://placehold.co/120x120/f4e8f2/76146f?text=Product";

const normalizeAttribute = (value) => {
  const text = Array.isArray(value)
    ? value.map((item) => String(item).trim()).filter(Boolean).join(", ")
    : String(value ?? "").trim();

  return ["", "null", "undefined"].includes(text.toLowerCase())
    ? ""
    : text;
};

const normalizeProduct = (product) => {
  const price =
    product.price === null ||
    product.price === undefined ||
    String(product.price).trim() === ""
      ? null
      : Number(product.price);

  const rating =
    product.rating === null ||
    product.rating === undefined ||
    String(product.rating).trim() === ""
      ? null
      : Number(product.rating);

  const rawReviewCount = product.reviewCount ?? product.reviews;
  const reviewCountValue =
    rawReviewCount === null ||
    rawReviewCount === undefined ||
    String(rawReviewCount).trim() === ""
      ? null
      : Number(rawReviewCount);
  const reviewCount =
    Number.isFinite(reviewCountValue) && reviewCountValue >= 0
      ? reviewCountValue
      : null;

  const quantity = Number(product.qty);
  const availability = String(product.isAvailable ?? "").toLowerCase();

  const brandValue =
    product.brandName ||
    (product.brand && typeof product.brand === "object"
      ? product.brand.name
      : "");

  const categoryValue =
    product.categoryName ||
    (product.category && typeof product.category === "object"
      ? product.category.name
      : "");

  return {
    ...product,
    id: product._id || product.id,
    name: product.name || product.title || "Product",
    price: Number.isFinite(price) ? price : null,
    image:
      product.imgurl ||
      product.image ||
      product.imageUrl ||
      fallbackImage,
    brandName: brandValue || "Brand information unavailable",
    categoryName: categoryValue || "Category information unavailable",
    rating: Number.isFinite(rating) ? rating : null,
    reviewCount,
    recommendationReason: product.recommendationReason || "",
    size: normalizeAttribute(product.size),
    color: normalizeAttribute(product.color),
    available:
      Number.isFinite(quantity) &&
      quantity > 0 &&
      !["false", "0", "unavailable"].includes(availability),
  };
};

const uniqueProducts = (products) => {
  const seen = new Set();

  return products.filter((product) => {
    const id = String(product.id || product._id || "");

    if (!id || seen.has(id)) return false;

    seen.add(id);
    return true;
  });
};

function AIChatAssistant() {
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([initialMessage]);

  const chatBodyRef = useRef(null);
  const inputRef = useRef(null);

  const suggestions = [
    "Show all products",
    "Show all my orders",
    "How many orders have I placed?",
    "Find products under ₹1000",
  ];

  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop =
        chatBodyRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  // =====================================
  // FORMAT HELPERS
  // =====================================

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price) =>
    Number(price || 0).toLocaleString("en-IN");

  const formatOrderDate = (date) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN");
  };

  // =====================================
  // ESCAPE HTML
  // =====================================

  const escapeHTML = (value) => {
    return String(value ?? "").replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });
  };

  // =====================================
  // DOWNLOAD ALL ORDERS PDF
  // =====================================

  const downloadOrdersPDF = (orders) => {
    if (!orders || orders.length === 0) {
      alert("No orders available to download.");
      return;
    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups to download the PDF.");
      return;
    }

    const totalAmount = orders.reduce((total, order) => {
      const amount = Number(order.grandTotal);

      return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    const rows = orders
      .map((order, index) => {
        const items = (order.items || [])
          .map(
            (item) =>
              `${escapeHTML(item.name)} × ${escapeHTML(item.quantity)}`
          )
          .join(", ");

        return `
          <tr>
            <td>${index + 1}</td>
            <td>#${escapeHTML(String(order.orderId || "").slice(-8))}</td>
            <td>${escapeHTML(formatOrderDate(order.createdAt))}</td>
            <td>${items || "N/A"}</td>
            <td>₹${escapeHTML(formatPrice(order.grandTotal))}</td>
            <td>${escapeHTML(order.paymentMethod || "N/A")}</td>
            <td>${escapeHTML(order.orderStatus || "N/A")}</td>
          </tr>
        `;
      })
      .join("");

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ShopUs - All Orders Report</title>

          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              color: #333;
            }

            h2 {
              text-align: center;
              color: #76146f;
            }

            .summary {
              margin: 20px 0;
              display: flex;
              justify-content: space-between;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
            }

            th, td {
              border: 1px solid #ccc;
              padding: 9px;
              text-align: left;
              font-size: 12px;
            }

            th {
              background: #f4e8f2;
              color: #76146f;
            }

            tfoot {
              font-weight: bold;
              background: #f4f4f4;
            }

            @media print {
              body {
                padding: 0;
              }
            }
          </style>
        </head>

        <body>
          <h2>ShopUs - All Orders Report</h2>

          <div class="summary">
            <strong>Total Orders: ${orders.length}</strong>
            <strong>Generated: ${escapeHTML(
              new Date().toLocaleDateString("en-IN")
            )}</strong>
          </div>

          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Order ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              ${rows}
            </tbody>

            <tfoot>
              <tr>
                <td colspan="4" style="text-align:right">
                  Grand Total
                </td>
                <td colspan="3">
                  ₹${escapeHTML(formatPrice(totalAmount))}
                </td>
              </tr>
            </tfoot>
          </table>
        </body>
      </html>
    `);

    printWindow.document.close();
    printWindow.focus();

    setTimeout(() => {
      printWindow.print();
    }, 500);
  };

  const downloadOrdersCSV = (orders) => {
    if (!orders?.length) {
      alert("No orders available to download.");
      return;
    }
    const headers = ["Order ID", "Date", "Products", "Total", "Payment Method", "Payment Status", "Order Status"];
    const escapeCell = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
    const rows = orders.map((order) => [
      order.orderId,
      formatOrderDate(order.createdAt),
      (order.items || []).map((item) => `${item.name} x${item.quantity}`).join("; "),
      order.grandTotal,
      order.paymentMethod,
      order.paymentStatus,
      order.orderStatus,
    ]);
    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "shopus-orders-report.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // =====================================
  // SEND MESSAGE
  // =====================================

  const handleSend = async (text = message) => {
    const userText = text.trim();

    if (!userText || isTyping) return;

    setMessages((prev) => [
      ...prev,
      {
        sender: "user",
        text: userText,
        time: new Date(),
      },
    ]);

    setMessage("");
    setIsTyping(true);

    try {
      const response = await api.post("/ai/chat", {
        message: userText,
        language: "hinglish",
        page: 1,
        pageSize: 20,
      });

      const data = response.data || {};

      const directProducts = uniqueProducts(
        (data.products || []).map(normalizeProduct)
      );

      const alternativeProducts = uniqueProducts(
        (data.alternatives || [])
          .flatMap((alternative) => alternative.products || [])
          .map(normalizeProduct)
      );

      const products =
        directProducts.length > 0
          ? directProducts
          : alternativeProducts;

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text:
            data.reply ||
            data.message ||
            "Maaf kijiye, mujhe response samajh nahi aaya. Dobara try karein.",

          products,
          orders: data.orders || [],
          analytics: data.analytics || null,

          relatedProducts:
            directProducts.length > 0 ? alternativeProducts : [],

          query: userText,
          pagination: data.pagination || null,
          time: new Date(),
          type: data.type,
          loginRequired: data.type === "login_required",
        },
      ]);
    } catch (error) {
      console.error(
        "ShopUs AI Chat Error:",
        error.response?.data || error
      );

      const errorData = error.response?.data || {};

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text:
            errorData.reply ||
            errorData.message ||
            "Maaf kijiye, abhi kuch problem aa rahi hai. Please dobara try karein.",
          time: new Date(),
          type: errorData.type,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // =====================================
  // LOAD MORE PRODUCTS
  // =====================================

  const handleLoadMore = async (itemIndex) => {
    const item = messages[itemIndex];

    if (
      !item?.query ||
      !item.pagination?.hasMore ||
      isTyping
    ) {
      return;
    }

    setIsTyping(true);

    setMessages((prev) =>
      prev.map((current, index) =>
        index === itemIndex
          ? { ...current, loadingMore: true }
          : current
      )
    );

    try {
      const response = await api.post("/ai/chat", {
        message: item.query,
        language: "hinglish",
        page: item.pagination.page + 1,
        pageSize: item.pagination.pageSize || 20,
      });

      const data = response.data || {};

      const nextProducts = uniqueProducts(
        (data.products || []).map(normalizeProduct)
      );

      setMessages((prev) =>
        prev.map((current, index) =>
          index === itemIndex
            ? {
                ...current,
                products: uniqueProducts([
                  ...(current.products || []),
                  ...nextProducts,
                ]),
                pagination: data.pagination || current.pagination,
                loadingMore: false,
                loadMoreError: null,
              }
            : current
        )
      );
    } catch (error) {
      console.error(
        "ShopUs AI Chat Load More Error:",
        error.response?.data || error
      );

      setMessages((prev) =>
        prev.map((current, index) =>
          index === itemIndex
            ? {
                ...current,
                loadingMore: false,
                loadMoreError:
                  error.response?.data?.message ||
                  "Unable to load more products. Please try again.",
              }
            : current
        )
      );
    } finally {
      setIsTyping(false);
    }
  };

  // =====================================
  // CLEAR CHAT
  // =====================================

  const clearChat = () => {
    setMessages([
      {
        ...initialMessage,
        time: new Date(),
      },
    ]);

    setMessage("");
    setIsTyping(false);
  };

  // =====================================
  // OPEN PRODUCT DETAILS
  // =====================================

  const openProductDetails = (product) => {
    if (!product.id) return;

    setIsOpen(false);

    navigate(
      `/Productinfo/${encodeURIComponent(product.id)}`
    );
  };

  // =====================================
  // PRODUCT CARDS - EXISTING SEARCH UI
  // =====================================

  const renderProductCards = (products) =>
    products.map((product) => (
      <button
        type="button"
        className="shopus-ai-product-card"
        key={product.id}
        onClick={() => openProductDetails(product)}
      >
        <img src={product.image} alt={product.name} />

        <div className="shopus-ai-product-info">
          <h4>{product.name}</h4>

          <strong>
            {product.price === null
              ? "Price unavailable"
              : `₹${formatPrice(product.price)}`}
          </strong>

          <span>
            {product.reviewCount > 0
              ? `★ ${product.rating === null ? "Rating unavailable" : `${product.rating}/5`} · ${product.reviewCount} review${product.reviewCount === 1 ? "" : "s"}`
              : product.reviewCount === 0
                ? "No customer reviews yet"
                : "Review count unavailable"}
          </span>

          {product.recommendationReason && (
            <span>{product.recommendationReason}</span>
          )}
         
          <span>
            {product.available ? "In stock" : "Unavailable"}
          </span>

          <span>View product details ↗</span>
        </div>
      </button>
    ));

  // =====================================
  // ALL PRODUCTS TABLE
  // =====================================

  const renderAllProductsTable = (products) => (
    <div className="shopus-ai-orders-wrap">
      <div className="shopus-ai-orders-table-scroll">
        <table className="table table-bordered table-hover shopus-ai-orders-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Product Name</th>
              <th>Brand</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>
                  <img
                    src={product.image}
                    alt={product.name}
                    style={{
                      width: "45px",
                      height: "45px",
                      objectFit: "cover",
                      borderRadius: "5px",
                    }}
                  />
                </td>

                <td>{product.name}</td>
                <td>{product.brandName}</td>
                <td>{product.categoryName}</td>

                <td>
                  {product.price === null
                    ? "N/A"
                    : `₹${formatPrice(product.price)}`}
                </td>

                <td>
                  {product.available ? "In Stock" : "Unavailable"}
                </td>

                <td>
                  <button
                    type="button"
                    className="shopus-ai-table-action"
                    onClick={() => openProductDetails(product)}
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // =====================================
  // ORDER TABLE WITH GRAND TOTAL + ACTIONS
  // =====================================

  const renderOrderTable = (orders) => {
    const totalAmount = orders.reduce((total, order) => {
      const amount = Number(order.grandTotal);

      return total + (Number.isFinite(amount) ? amount : 0);
    }, 0);

    return (
      <div className="shopus-ai-orders-wrap">
        <div className="shopus-ai-orders-table-scroll">
          <table className="table table-bordered table-hover shopus-ai-orders-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Order Status</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order, index) => (
                <tr key={order.orderId || index}>
                  <td>
                    #{String(order.orderId || "").slice(-8)}
                  </td>

                  <td>{formatOrderDate(order.createdAt)}</td>

                  <td>
                    {(order.items || [])
                      .map(
                        (item) =>
                          `${item.name} × ${item.quantity}`
                      )
                      .join(", ") || "N/A"}
                  </td>

                  <td>₹{formatPrice(order.grandTotal)}</td>

                  <td>
                    {order.paymentMethod || "N/A"}
                    <br />
                    <small>{order.paymentStatus || "N/A"}</small>
                  </td>

                  <td>
                    <span className="shopus-ai-order-status">
                      {order.orderStatus || "N/A"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>

            <tfoot>
              <tr>
                <td
                  colSpan="3"
                  style={{
                    textAlign: "right",
                    fontWeight: "700",
                    background: "#f4f4f4",
                  }}
                >
                  Total Amount of All Orders:
                </td>

                <td
                  colSpan="3"
                  style={{
                    fontWeight: "700",
                    background: "#f4f4f4",
                    color: "#198754",
                  }}
                >
                  ₹{formatPrice(totalAmount)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* ORDER SUMMARY */}

        <div style={{ padding: "10px", fontSize: "12px" }}>
          <strong>Total Orders: {orders.length}</strong>
        </div>

        {/* Downloadable order report exports */}

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            padding: "10px",
          }}
        >
          <button
            type="button"
            className="shopus-ai-table-action"
            onClick={() => downloadOrdersCSV(orders)}
          >
            ↓ Download CSV
          </button>

          <button
            type="button"
            className="shopus-ai-table-action"
            onClick={() => downloadOrdersPDF(orders)}
          >
            ↓ Download PDF
          </button>

        </div>
      </div>
    );
  };

  // =====================================
  // ORDER ANALYTICS
  // =====================================

  const renderOrderAnalytics = (analytics) => {
    if (!analytics) return null;

    const statistics = [
      ["Total Orders", analytics.totalOrders],
      ["Delivered Orders", analytics.deliveredOrders],
      ["Pending Orders", analytics.pendingOrders],
      ["Cancelled Orders", analytics.cancelledOrders],
      ["Paid Orders", analytics.paidOrders],
      ["Pending Payments", analytics.pendingPayments],
      ["Total Amount Spent", `₹${formatPrice(analytics.totalSpent)}`],
    ];

    return (
      <div className="shopus-ai-orders-wrap">
        <div className="shopus-ai-orders-table-scroll">
          <table className="table table-bordered table-hover shopus-ai-orders-table">
            <thead>
              <tr>
                <th>Order Statistics</th>
                <th>Count / Amount</th>
              </tr>
            </thead>

            <tbody>
              {statistics.map(([label, value]) => (
                <tr key={label}>
                  <td>{label}</td>
                  <td>{value ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  // =====================================
  // UI
  // =====================================

  return (
    <div className="shopus-ai-container">
      {!isOpen && (
        <button
          className="shopus-ai-toggle"
          onClick={() => setIsOpen(true)}
          aria-label="Open ShopUs AI Assistant"
        >
          <span className="shopus-ai-icon">✦</span>
          <span className="shopus-ai-pulse"></span>
        </button>
      )}

      {isOpen && (
        <div className="shopus-ai-window">
          {/* Header */}

          <div className="shopus-ai-header">
            <div className="shopus-ai-profile">
              <div className="shopus-ai-avatar">✦</div>

              <div>
                <h3>ShopUs AI</h3>
                <span>
                  <i></i> Your Personal Shopping Assistant
                </span>
              </div>
            </div>

            <div className="shopus-ai-header-actions">
              <button
                className="shopus-ai-clear"
                onClick={clearChat}
                title="Clear chat"
                aria-label="Clear chat"
                disabled={isTyping}
              >
                ↻
              </button>

              <button
                className="shopus-ai-close"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
              >
                ×
              </button>
            </div>
          </div>

          {/* Chat Body */}

          <div className="shopus-ai-body" ref={chatBodyRef}>
            <div className="shopus-ai-date">
              SHOPUS ASSISTANT
            </div>

            {messages.map((item, index) => (
              <div
                key={index}
                className={`shopus-ai-message-row ${
                  item.sender === "user" ? "user-row" : "ai-row"
                }`}
              >
                {item.sender === "ai" && (
                  <div className="shopus-ai-small-avatar">
                    ✦
                  </div>
                )}

                <div className="shopus-ai-message-content">
                  <div
                    className={`shopus-ai-message ${
                      item.sender === "user"
                        ? "user-message"
                        : "ai-message"
                    }`}
                  >
                    {item.text}
                  </div>

                  {/* LOGIN REQUIRED */}

                  {item.loginRequired && (
                    <button
                      type="button"
                      className="shopus-ai-table-action"
                      onClick={() => {
                        setIsOpen(false);
                        navigate("/login");
                      }}
                    >
                      Login
                    </button>
                  )}

                  {/* ALL ORDERS TABLE */}

                  {item.type === "order_list" && (
                    item.orders?.length > 0 ? (
                      renderOrderTable(item.orders)
                    ) : (
                      <p className="shopus-ai-empty-orders">
                        No orders found.
                      </p>
                    )
                  )}

                  {/* ORDER ANALYTICS TABLE */}

                  {item.type === "order_analytics" &&
                    renderOrderAnalytics(item.analytics)}

                  {/* ALL PRODUCTS TABLE */}

                  {item.type === "all_products" && (
                    item.products?.length > 0 ? (
                      renderAllProductsTable(item.products)
                    ) : (
                      <p className="shopus-ai-empty-orders">
                        No products found.
                      </p>
                    )
                  )}

                  {/* PRODUCT SEARCH CARDS */}

                  {item.type !== "all_products" &&
                    item.products?.length > 0 && (
                      <div className="shopus-ai-products">
                        {renderProductCards(item.products)}
                      </div>
                    )}

                  {/* RELATED PRODUCTS */}

                  {item.relatedProducts?.length > 0 && (
                    <div className="shopus-ai-related-products">
                      <p>Related products</p>

                      <div className="shopus-ai-products">
                        {renderProductCards(item.relatedProducts)}
                      </div>
                    </div>
                  )}

                  {/* LOAD MORE */}

                  {item.pagination?.hasMore && (
                    <div className="shopus-ai-load-more-wrap">
                      <button
                        type="button"
                        className="shopus-ai-load-more"
                        onClick={() => handleLoadMore(index)}
                        disabled={isTyping}
                      >
                        {item.loadingMore
                          ? "Loading..."
                          : "Load more products"}
                      </button>

                      {item.loadMoreError && (
                        <span className="shopus-ai-load-more-error">
                          {item.loadMoreError}
                        </span>
                      )}
                    </div>
                  )}

                  <span className="shopus-ai-time">
                    {formatTime(item.time)}
                  </span>
                </div>
              </div>
            ))}

            {/* TYPING INDICATOR */}

            {isTyping && (
              <div className="shopus-ai-message-row ai-row">
                <div className="shopus-ai-small-avatar">
                  ✦
                </div>

                <div className="shopus-ai-typing">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            )}

            {/* SUGGESTIONS */}

            {messages.length === 1 && (
              <div className="shopus-ai-suggestions">
                <p>Try asking me</p>

                {suggestions.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => handleSend(item)}
                    disabled={isTyping}
                  >
                    {item}
                    <span>↗</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Input */}

          <div className="shopus-ai-footer">
            <div className="shopus-ai-input-box">
              <textarea
                ref={inputRef}
                rows="1"
                placeholder="Ask anything about shopping..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
              />

              <button
                onClick={() => handleSend()}
                disabled={!message.trim() || isTyping}
                aria-label="Send message"
              >
                ➤
              </button>
            </div>

            <p>Powered by ShopUs Intelligence</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default AIChatAssistant;
