import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from "@mui/material";
import { FavoriteRounded } from "@mui/icons-material";
import { useAppTheme } from "../context/ThemeContext";

interface ConfirmDeleteDialogProps {
  open: boolean;
  dateLabel?: string;
  deleting?: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

function ConfirmDeleteDialog({
  open,
  dateLabel,
  deleting = false,
  onClose,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  const { colors } = useAppTheme();

  return (
    <Dialog
      open={open}
      onClose={() => !deleting && onClose()}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            borderRadius: 3.5,
            backgroundColor: colors.surface,
            border: "1px solid #F472B6",
            boxShadow: "0 16px 40px rgba(219, 39, 119, 0.2)",
            p: 0.5,
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          fontWeight: 700,
          color: colors.textPrimary,
          pb: 1,
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: colors.pinkBg,
            color: colors.pinkText,
            flexShrink: 0,
          }}
        >
          <FavoriteRounded fontSize="small" />
        </Box>
        Letting Go of This Entry?
      </DialogTitle>

      <DialogContent>
        <Typography
          variant="body2"
          sx={{ color: colors.textSecondary, lineHeight: 1.6 }}
        >
          Every little moment with you matters, love. Are you sure you want to
          gently remove this period log from our memory?
        </Typography>

        {dateLabel && (
          <Box
            sx={{
              mt: 2,
              px: 1.75,
              py: 1,
              borderRadius: 2,
              backgroundColor: colors.pinkSoftBg,
              border: "1px solid #F472B6",
            }}
          >
            <Typography
              variant="body2"
              sx={{
                fontWeight: 600,
                color: colors.pinkText,
                textAlign: "center",
              }}
            >
              {dateLabel}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          disabled={deleting}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            color: colors.textSecondary,
            borderRadius: 2,
          }}
        >
          Keep It
        </Button>
        <Button
          variant="contained"
          disabled={deleting}
          onClick={onConfirm}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderRadius: 2,
            backgroundColor: "#DB2777",
            color: "#FFFFFF",
            "&:hover": { backgroundColor: "#BE185D" },
          }}
        >
          {deleting ? "Removing..." : "Yes, Remove"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ConfirmDeleteDialog;
