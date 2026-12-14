import { useState } from "react";
import { Modal, Button, Icon } from "@wordpress/components";
import { __, sprintf } from "@wordpress/i18n";
import './clipboard.scss';

const CopyIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);

const ShareIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
    <polyline points="16 6 12 2 8 6"></polyline>
    <line x1="12" y1="2" x2="12" y2="15"></line>
  </svg>
);

const ClipBoard = ({ shortcode, embedCode, title }) => {
  const [copiedType, setCopiedType] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCopy = (text, type) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand("copy");
      setCopiedType(type);
      setTimeout(() => setCopiedType(""), 2000);
    } catch (err) {
      console.error("Fallback: Unable to copy", err);
    }
    document.body.removeChild(textarea);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(err => {
        console.error("Modern API: Unable to copy", err);
      });
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <section className="bppivClipBoard" onClick={(e) => e.stopPropagation()}>
      <div className="bppivClipBtnWrapper">
        <p className="bppivClipBoardTitle">{embedCode ? __("Copy shortcode or click Embed to share on other sites:", "panorama") : __("Copy the shortcode:", "panorama")}</p>

        <div className="clipActionGroup">
          <button
            type="button"
            className="shortcode_copy_btn"
            onClick={() => handleCopy(shortcode, "shortcode")}
            title={__("Click to copy shortcode", "panorama")}
          >
            <code className="shortcode_text">{shortcode}</code>
            <span className="copy_status_overlay">
              {copiedType === "shortcode" ? __("Copied!", "panorama") : <CopyIcon />}
            </span>
          </button>

          {embedCode && (
            <button
              type="button"
              className="bppiv-embed-trigger-btn"
              onClick={openModal}
            >
              <ShareIcon /> {__("Embed", "panorama")}
            </button>
          )}
        </div>
      </div>

      {embedCode && isModalOpen && (
        <Modal
          title={sprintf(/* translators: %s: title of the item to embed. */ __("Embed %s", "panorama"), title)}
          onRequestClose={closeModal}
          className="bppiv-embed-modal-react"
        >
          <div className="bppiv-modal-content-react">
            <div className="textarea-wrapper">
              <textarea
                className="bppiv-iframe-code-react"
                value={embedCode}
                readOnly
              />
            </div>

            <div className="embed-notes-container">
              <p className="bppiv-embed-note">
                <span className="note-label">{__("Note:", "panorama")}</span> {__("If the panorama appears misaligned on your page, wrap the iframe inside a ", "panorama")}
                <code className="highlight-tag">&lt;div&gt;</code> {__(" container. This usually fixes alignment issues in some editors.", "panorama")}
              </p>

              <p className="bppiv-embed-note">
                <span className="note-label">{__("Note:", "panorama")}</span> {__("If you copy the embed code and the panorama does not display correctly, please go to your WordPress admin dashboard ", "panorama")}
                <span className="menu-path">
                  {__("Settings", "panorama")} <Icon icon="arrow-right-alt" /> {__("Permalinks", "panorama")}
                </span>
                {__(" and click ", "panorama")} <span className="action-highlight">{__("Save Changes", "panorama")}</span>.
                {__(" This refreshes the URLs and ensures the embed works properly.", "panorama")}
              </p>
            </div>

            <Button
              isPrimary
              className="bppiv-copy-embed-btn-react"
              onClick={() => handleCopy(embedCode, "modal_embed")}
            >
              {copiedType === "modal_embed" ? __("Copied!", "panorama") : __("Copy Embed Code", "panorama")}
            </Button>
          </div>
        </Modal>
      )}
    </section>
  );
};

export default ClipBoard;
