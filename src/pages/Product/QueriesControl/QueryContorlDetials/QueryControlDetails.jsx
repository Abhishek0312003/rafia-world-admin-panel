import React, { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import { fetchQueryControlDetails } from "../../../../features/AllQueriesControlApi/allQueriesControl.service";
import { getQueryQuotationSnapshot,deleteQuotationAgainstQuery } from "../../../../features/quotationAgainstQuery.service";
import { useSnackbar } from "notistack";
function QueryControlDetails() {
  const { qcId } = useParams();
  const location = useLocation();
  const queryReference = location.state?.QueryPublicId || qcId;
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enqueueSnackbar } = useSnackbar();
const [sendingQuotationId, setSendingQuotationId] = useState(null);

const [deletingQuotationId, setDeletingQuotationId] = useState(null);



  useEffect(() => {
    const loadDetails = async () => {
      try {
        const res = await fetchQueryControlDetails(qcId);
        setData(res);
      } catch (err) {
        setError(
          "We are unable to load the query details at this moment. Please try again later."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [qcId]);

  const downloadProductDetails = () => {
    if (!data) return;

    const { productQuery, category, buyer, control } = data;
    
    let content = `Query Details - ${queryReference}\n`;
    content += `Generated on: ${new Date().toLocaleString()}\n`;
    content += "=".repeat(50) + "\n\n";

    // Query Overview
    content += "QUERY OVERVIEW\n";
    content += `Current Status: ${formatText(control?.Status)}\n`;
    content += `Control Reference: ${control?.QueriesControlPublicId}\n`;
    content += `Created On: ${formatDate(control?.createdAt)}\n`;
    content += `Suppliers Contacted: ${formatCount(control?.QueriesSentTo)}\n`;
    content += `Quotations Received: ${formatCount(control?.QuotationsReceived)}\n\n`;

    // Category
    content += "PRODUCT CATEGORY\n";
    content += `Category Name: ${category.CategoryName}\n`;
    content += `Category Reference ID: ${category?.CategoryPublicId}\n\n`;

    // Product Requirements
    content += "PRODUCT REQUIREMENTS\n";
    const productDetails = renderProductDetailsForDownload(productQuery);
    content += productDetails + "\n";

    // Buyer Information
    content += "BUYER INFORMATION\n";
    content += `Buyer Name: ${buyer?.user_name || "—"}\n`;
    content += `Company Name: ${buyer?.company_name || "—"}\n`;
    content += `Email Address: ${buyer?.email || "—"}\n`;
    content += `Contact Number: ${buyer?.phone_number || "—"}\n`;
    content += `GST Number: ${buyer?.gstin_number || "—"}\n`;

    // Create and download file
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `query-details-${queryReference}-${new Date().toISOString().split("T")[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAssignSellers = () => {
    navigate(`/admin/queries/${control.QueriesControlPublicId}/assign-sellers`, {
      state: {
        QueriesControlPublicId: control.QueriesControlPublicId,
        QueryPublicId: control.QueryPublicId,
        CategoryName: category.CategoryName,
        CategoryPublicId: category.CategoryPublicId,
        buyerUserId: buyer?.user_id,
        buyerPublicId: buyer?.user_public_id,
        QueriesSentTo: control.QueriesSentTo || [],
      },
    });
  };

  const handleSendQuotationToBuyer = async (quotationPublicId) => {
    try {
      setSendingQuotationId(quotationPublicId);
  
      const res = await getQueryQuotationSnapshot(
        control.QueryPublicId,
        quotationPublicId
      );
  
      enqueueSnackbar(
        res?.message || "Quotation sent to buyer successfully.",
        { variant: "success" }
      );
    } catch (err) {
      enqueueSnackbar(
        err?.response?.data?.message ||
          "Failed to send quotation email.",
        { variant: "error" }
      );
    } finally {
      setSendingQuotationId(null);
    }
  };
  

  const handleDeleteQuotation = async (quotationPublicId) => {
    try {
      setDeletingQuotationId(quotationPublicId);
  
      const res = await deleteQuotationAgainstQuery(
        control.QueryPublicId,
        quotationPublicId
      );
  
      enqueueSnackbar(
        res?.message || "Quotation deleted successfully.",
        { variant: "success" }
      );
  
      // ✅ REMOVE FROM UI (NO RELOAD)
      setData((prev) => ({
        ...prev,
        control: {
          ...prev.control,
          QuotationsReceived: prev.control.QuotationsReceived.filter(
            (q) => q.quotationPublicId !== quotationPublicId
          ),
        },
      }));
    } catch (err) {
      enqueueSnackbar(
        err?.response?.data?.message ||
          "Failed to delete quotation.",
        { variant: "error" }
      );
    } finally {
      setDeletingQuotationId(null);
    }
  };
  

  if (loading) {
    return <p style={{ color: "#8d6e4b" }}>Loading query details…</p>;
  }

  if (error) {
    return <p style={{ color: "#a94442" }}>{error}</p>;
  }

  if (!data) {
    return <p style={{ color: "#8d6e4b" }}>No query information available.</p>;
  }

  const { control, category, productQuery, buyer } = data;

  return (
    <div style={{ padding: 20, background: "#f6f2eb", minHeight: "100vh" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2 style={{ color: "#4b2e1a" }}>Query Details — {queryReference}</h2>

        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={downloadProductDetails}
            style={{
              backgroundColor: "#8d6e4b",
              color: "#fff",
              border: "none",
              borderRadius: 8,
              padding: "10px 16px",
              fontSize: 13,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
      
            Download Details
          </button>

          {control?.Status === "open" && (
            <button
              onClick={handleAssignSellers}
              style={{
                backgroundColor: "#4b2e1a",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "10px 16px",
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Send Quotation Request
            </button>
          )}
        </div>
      </div>

      <Section title="Query Overview">
        <Row label="Current Status" value={formatText(control?.Status)} />
        <Row label="Control Reference" value={control?.QueriesControlPublicId} />
        <Row label="Created On" value={formatDate(control?.createdAt)} />
        <Row
          label="Suppliers Contacted"
          value={formatCount(control?.QueriesSentTo)}
        />
        <Row
          label="Quotations Received"
          value={formatCount(control?.QuotationsReceived)}
        />
      </Section>

      {/* CATEGORY */}
      <Section title="Product Category">
        <Row label="Category Name" value={category.CategoryName} />
        <Row
          label="Category Reference ID"
          value={category?.CategoryPublicId}
        />
      </Section>

      {/* PRODUCT DETAILS */}
      <Section title="Product Requirements">
        {renderProductDetails(productQuery)}
      </Section>

      {/* BUYER */}
      <Section title="Buyer Information">
        <Row label="Buyer Name" value={buyer?.user_name} />
        <Row label="Company Name" value={buyer?.company_name} />
        <Row label="Email Address" value={buyer?.email} />
        <Row label="Contact Number" value={buyer?.phone_number} />
        <Row label="GST Number" value={buyer?.gstin_number} />
      </Section>

{/* QUOTATIONS RECEIVED */}
<Section title="Quotations Received">
  {control.QuotationsReceived?.length ? (
    control.QuotationsReceived.map((q, index) => (
      <div
        key={q.quotationId || index}
        style={{
          border: "1px solid #e5ddd3",
          borderRadius: 10,
          padding: 14,
          marginBottom: 14,
        }}
      >
        {/* HEADER */}
        <div style={{ marginBottom: 10 }}>
          <Row label="Quotation ID" value={q.quotationPublicId} />
          <Row label="Control ID" value={q.QueriesControlPublicId} />
          <Row label="Uploaded At" value={formatDate(q.uploadedAt)} />
        </div>

        {/* ADMIN */}
        {q.uploadedByAdmin && (
          <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
            {q.uploadedByAdmin.ProfilePicUrl && (
              <img
                src={q.uploadedByAdmin.ProfilePicUrl}
                alt={q.uploadedByAdmin.FullName}
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  objectFit: "cover",
                }}
              />
            )}
            <div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>
                {q.uploadedByAdmin.FullName}
              </div>
              <div style={{ fontSize: 12, color: "#8d6e4b" }}>
                {q.uploadedByAdmin.Email}
              </div>
            </div>
          </div>
        )}

        {/* PDF FILES */}
        {q.pdfFiles?.length ? (
          q.pdfFiles.map((file, i) => (
            <div
              key={i}
              style={{
                borderTop: "1px dashed #ddd",
                paddingTop: 10,
                marginTop: 10,
              }}
            >
              <Row label="Document Note" value={file.note} />

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  marginTop: 10,
                  padding: "10px 12px",
                  background: "#f6f2eb",
                  borderRadius: 8,
                }}
              >
                <div
                  style={{
                    width: 42,
                    height: 52,
                    borderRadius: 6,
                    background: "#fff",
                    border: "1px solid #e5ddd3",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    color: "#4b2e1a",
                  }}
                >
                  PDF
                </div>

                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>
                    Quotation Document
                  </div>
                  <div style={{ fontSize: 12, color: "#8d6e4b" }}>
                    {file.note}
                  </div>
                </div>

                <a
                  href={file.url}
                  download
                  style={{
                    fontSize: 13,
                    padding: "6px 10px",
                    borderRadius: 6,
                    background: "#8d6e4b",
                    color: "#fff",
                    textDecoration: "none",
                  }}
                >
                  Download
                </a>
              </div>
            </div>
          ))
        ) : (
          <MutedText text="No quotation documents attached." />
        )}

        {/* ACTIONS */}
        <div style={{ marginTop: 14, display: "flex", flexDirection: "column", gap: 8 }}>
          <button
            disabled={sendingQuotationId === q.quotationPublicId}
            onClick={() => handleSendQuotationToBuyer(q.quotationPublicId)}
            style={{
              background:
                sendingQuotationId === q.quotationPublicId
                  ? "#ccc"
                  : "#8d6e4b",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "8px 14px",
              fontSize: 13,
              cursor:
                sendingQuotationId === q.quotationPublicId
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {sendingQuotationId === q.quotationPublicId
              ? "Sending…"
              : "Send Quotation to Buyer"}
          </button>

          <button
            disabled={deletingQuotationId === q.quotationPublicId}
            onClick={() => handleDeleteQuotation(q.quotationPublicId)}
            style={{
              background:
                deletingQuotationId === q.quotationPublicId
                  ? "#ccc"
                  : "#8d6e4b",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "8px 14px",
              fontSize: 13,
              cursor:
                deletingQuotationId === q.quotationPublicId
                  ? "not-allowed"
                  : "pointer",
            }}
          >
            {deletingQuotationId === q.quotationPublicId
              ? "Deleting…"
              : "Delete Quotation"}
          </button>
        </div>
      </div>
    ))
  ) : (
    <MutedText text="No quotations received yet." />
  )}
</Section>


      {/* ACTIVITY LOG */}
      <Section title="Activity History">
        {control.ActivityLog?.length ? (
          control.ActivityLog.map((log, index) => (
            <div key={index} style={{ fontSize: 13, marginBottom: 6 }}>
              <strong>{formatText(log.action)}</strong> — {formatDate(log.timestamp)}
            </div>
          ))
        ) : (
          <MutedText text="No activity has been recorded yet." />
        )}
      </Section>
    </div>
  );
}

export default QueryControlDetails;

/* ============================================================
   GENERIC RENDERERS & FORMATTERS
============================================================ */

function renderProductDetails(productQuery) {
  if (!productQuery) {
    return <MutedText text="Product details are not available." />;
  }

  const hiddenFields = [
    "id",
    "createdAt",
    "updatedAt",
    "CategoryPublicId",
    "Raised_By_User_Id",
    "Status",
  ];

  const entries = Object.entries(productQuery).filter(
    ([key, value]) => !hiddenFields.includes(key) && value !== null
  );

  if (!entries.length) {
    return <MutedText text="No specific requirements were provided." />;
  }

  return entries.map(([key, value]) => {
    const formattedLabel = formatLabel(key);
    let formattedValue = formatValue(value);
    
    // Check if this is an image URL field
    if (typeof value === "string" && (key.toLowerCase().includes("image") || key.toLowerCase().includes("img"))) {
      return (
        <div key={key} style={{ fontSize: 13, marginBottom: 12 }}>
          <strong style={{ color: "#4b2e1a", display: "block", marginBottom: 4 }}>
            {formattedLabel}:
          </strong>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "#4b2e1a", textDecoration: "underline" }}
            >
              {value}
            </a>
            <div style={{ width: "80px", height: "80px", border: "1px solid #ddd", borderRadius: "4px", overflow: "hidden" }}>
              <img
                src={value}
                alt={formattedLabel}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iODAiIGhlaWdodD0iODAiIHZpZXdCb3g9IjAgMCA4MCA4MCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iODAiIGhlaWdodD0iODAiIGZpbGw9IiNGNUY1RjUiLz48cGF0aCBkPSJNNDAgNDJDMzggNDIgMzcgNDEgMzcgMzlTMzggMzYgNDAgMzZzMyAxIDMgM3MtMSAzLTMgM3ptMCAxQzQzIDQzIDQ0IDQyIDQ0IDM5UzQzIDM1IDQwIDM1cy00IDItNCA1IDIgNCA0IDR6IiBmaWxsPSIjQ0NDIi8+PHBhdGggZD0iTTM2LjUgMzNIMjZWNTZoMjhWMzZoLTEuNVYzM3pNNDQgMzZIMjZ2MThoMThWMzZ6IiBmaWxsPSIjQ0NDIi8+PC9zdmc+";
                }}
              />
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <Row
        key={key}
        label={formattedLabel}
        value={formattedValue}
      />
    );
  });
}

function renderProductDetailsForDownload(productQuery) {
  if (!productQuery) return "Product details are not available.";

  const hiddenFields = [
    "id",
    "createdAt",
    "updatedAt",
    "CategoryPublicId",
    "Raised_By_User_Id",
    "Status",
  ];

  const entries = Object.entries(productQuery).filter(
    ([key, value]) => !hiddenFields.includes(key) && value !== null
  );

  if (!entries.length) return "No specific requirements were provided.";

  let result = "";
  entries.forEach(([key, value]) => {
    const label = formatLabel(key);
    const formattedValue = formatValue(value);
    
    // For image URLs, include them as clickable links in the text file
    if (typeof value === "string" && (key.toLowerCase().includes("image") || key.toLowerCase().includes("img"))) {
      result += `${label}: ${value}\n`;
    } else {
      result += `${label}: ${formattedValue}\n`;
    }
  });

  return result;
}

function formatLabel(key) {
  return key
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .replace(/\s+/g, " ")
    .trim();
}

function formatValue(value) {
  if (typeof value === "boolean") {
    return value ? "Yes" : "No";
  }
  return String(value);
}

function formatDate(date) {
  return date ? new Date(date).toLocaleString() : "—";
}

function formatText(text) {
  return text
    ? text
        .replace(/_/g, " ")
        .toLowerCase()
        .replace(/^\w/, (c) => c.toUpperCase())
    : "—";
}

function formatCount(value) {
  if (!Array.isArray(value)) return "—";
  return value.length > 0 ? value.length : "None yet";
}

/* ============================================================
   UI HELPERS
============================================================ */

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
      <h3 style={{ color: "#4b2e1a", marginBottom: 10 }}>{title}</h3>
      {children}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div style={{ fontSize: 13, marginBottom: 6 }}>
      <strong style={{ color: "#4b2e1a" }}>{label}:</strong>{" "}
      <span style={{ color: "#8d6e4b" }}>{value || "—"}</span>
    </div>
  );
}

function MutedText({ text }) {
  return <p style={{ fontSize: 13, color: "#999" }}>{text}</p>;
}