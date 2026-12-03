import { useState } from "react";
import { Snackbar, Alert, AlertTitle } from "@mui/material";

function SuccessToast({ open, onClose, subscriptionId, blockchainId }) {
  return (
    <Snackbar
      open={open}
      autoHideDuration={5000} // disappears after 5 seconds
      onClose={onClose}
      anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
    >
      <Alert
        onClose={onClose}
        severity="success"
        variant="filled"
        sx={{ width: "100%" }}
      >
        <AlertTitle>Subscription Saved ✅</AlertTitle>
        <strong>Subscription ID:</strong> {subscriptionId}
        {blockchainId && (
          <>
            <br />
            <strong>Blockchain Ref:</strong> {blockchainId}
          </>
        )}
      </Alert>
    </Snackbar>
  );
}
export default SuccessToast;
