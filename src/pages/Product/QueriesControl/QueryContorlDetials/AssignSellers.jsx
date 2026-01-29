import React, { useEffect, useState, useMemo } from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";

import {
  fetchSellersByCategory,
  assignQueryToSellers,
} from "../../../../features/AllQueriesControlApi/allQueriesControl.service";

function AssignSellers() {
  const { qcId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  /* ============================================================
     CONTEXT FROM PREVIOUS PAGE
  ============================================================ */
  const {
    QueriesControlPublicId,
    QueryPublicId,
    CategoryName,
    CategoryPublicId,
    buyerPublicId,
    QueriesSentTo = [],
  } = location.state || {};

  /* ============================================================
     STATE
  ============================================================ */
  const [sellers, setSellers] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  /* ============================================================
     PREPARE SENT SELLER IDS (FAST LOOKUP)
  ============================================================ */
  const sentSellerIds = useMemo(() => {
    if (!Array.isArray(QueriesSentTo)) return new Set();
    return new Set(
      QueriesSentTo.map((s) => s.user_public_id).filter(Boolean)
    );
  }, [QueriesSentTo]);

  /* ============================================================
     LOAD SELLERS BY CATEGORY
  ============================================================ */
  useEffect(() => {
    if (!CategoryName || !QueriesControlPublicId) {
      setError(
        "Required query context is missing. Please go back and try again."
      );
      setLoading(false);
      return;
    }

    const loadSellers = async () => {
      try {
        const res = await fetchSellersByCategory(CategoryName);

        const apiSellers = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res)
          ? res
          : [];

        /* ❌ Remove query creator (buyer) */
        const filtered = apiSellers.filter(
          (s) => s.user_public_id !== buyerPublicId
        );

        setSellers(filtered);
      } catch (err) {
        setError(
          "Unable to fetch sellers for this category. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };

    loadSellers();
  }, [CategoryName, QueriesControlPublicId, buyerPublicId]);

  /* ============================================================
     SELECTION HANDLING (BLOCK SENT SELLERS)
  ============================================================ */
  const toggleSeller = (sellerPublicId) => {
    if (sentSellerIds.has(sellerPublicId)) return;

    setSelected((prev) =>
      prev.includes(sellerPublicId)
        ? prev.filter((id) => id !== sellerPublicId)
        : [...prev, sellerPublicId]
    );
  };

  /* ============================================================
     SUBMIT
  ============================================================ */
  const handleSubmit = async () => {
    if (!selected.length) {
      alert("Please select at least one seller.");
      return;
    }

    setSubmitting(true);

    try {
      await assignQueryToSellers({
        QueriesControlPublicId,
        sellerPublicIds: selected,
      });

      alert(
        "Quotation requests have been successfully sent to selected sellers."
      );

      navigate(-1);
    } catch (err) {
      alert(
        "Failed to send quotation requests. Please try again later."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /* ============================================================
     UI STATES
  ============================================================ */
  if (loading) {
    return (
      <p style={{ padding: 20, color: "#8d6e4b" }}>
        Loading sellers…
      </p>
    );
  }

  if (error) {
    return (
      <p style={{ padding: 20, color: "#a94442" }}>
        {error}
      </p>
    );
  }

  /* ============================================================
     RENDER
  ============================================================ */
  return (
    <div
      style={{
        padding: 20,
        background: "#f6f2eb",
        minHeight: "100vh",
      }}
    >
      {/* HEADER */}
      <Header
        title={`Assign Sellers — ${QueryPublicId || "—"}`}
        onBack={() => navigate(-1)}
      />

      {/* CONTEXT */}
      <Section title="Query Context">
        <Row label="Query Reference" value={QueryPublicId} />
        <Row label="Category" value={CategoryName} />
        <Row
          label="Already Contacted"
          value={`${sentSellerIds.size} seller(s)`}
        />
        <Row
          label="Selected Sellers"
          value={`${selected.length} selected`}
        />
      </Section>

      {/* SELLERS */}
      <Section title="Available Sellers">
        {sellers.length ? (
          sellers.map((seller) => {
            const alreadySent = sentSellerIds.has(
              seller.user_public_id
            );

            return (
              <div
                key={seller.user_public_id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "8px 0",
                  borderBottom: "1px solid #eee",
                  opacity: alreadySent ? 0.5 : 1,
                }}
              >
                <input
                  type="checkbox"
                  disabled={alreadySent}
                  checked={
                    alreadySent ||
                    selected.includes(
                      seller.user_public_id
                    )
                  }
                  onChange={() =>
                    toggleSeller(seller.user_public_id)
                  }
                  style={{ marginRight: 10 }}
                />

                <div style={{ fontSize: 13 }}>
                  <strong>{seller.user_name}</strong>

                  <div style={{ color: "#8d6e4b" }}>
                    {seller.company_name || "—"}
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: "#999",
                    }}
                  >
                    Products:{" "}
                    {Array.isArray(
                      seller.seller_products
                    )
                      ? seller.seller_products.join(
                          ", "
                        )
                      : "—"}
                  </div>

                  {alreadySent && (
                    <div
                      style={{
                        fontSize: 11,
                        color: "#a94442",
                        marginTop: 2,
                      }}
                    >
                      Quotation request already sent
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <MutedText text="No eligible sellers found for this category." />
        )}
      </Section>

      {/* ACTION */}
      <div style={{ marginTop: 20 }}>
        <button
          disabled={
            submitting || !selected.length
          }
          onClick={handleSubmit}
          style={{
            backgroundColor: "#4b2e1a",
            color: "#fff",
            border: "none",
            borderRadius: 8,
            padding: "10px 18px",
            fontSize: 14,
            cursor:
              submitting || !selected.length
                ? "not-allowed"
                : "pointer",
            opacity:
              submitting || !selected.length
                ? 0.6
                : 1,
          }}
        >
          {submitting
            ? "Sending Requests…"
            : "Send Quotation Request"}
        </button>
      </div>
    </div>
  );
}

export default AssignSellers;

/* ============================================================
   SMALL UI HELPERS
============================================================ */

function Header({ title, onBack }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
      }}
    >
      <h2 style={{ color: "#4b2e1a" }}>
        {title}
      </h2>

      <button
        onClick={onBack}
        style={{
          background: "transparent",
          border: "1px solid #4b2e1a",
          color: "#4b2e1a",
          borderRadius: 6,
          padding: "6px 12px",
          cursor: "pointer",
        }}
      >
        Back
      </button>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div
      style={{
        background: "#fff",
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
      }}
    >
      <h3
        style={{
          color: "#4b2e1a",
          marginBottom: 10,
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ fontSize: 13, marginBottom: 6 }}>
      <strong style={{ color: "#4b2e1a" }}>
        {label}:
      </strong>{" "}
      <span style={{ color: "#8d6e4b" }}>
        {value || "—"}
      </span>
    </div>
  );
}

function MutedText({ text }) {
  return (
    <p style={{ fontSize: 13, color: "#999" }}>
      {text}
    </p>
  );
}
