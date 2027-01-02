import { createBlock } from '@wordpress/blocks';
import { InnerBlocks, useBlockProps } from '@wordpress/block-editor';
import { dispatch, useSelect } from '@wordpress/data';
import { useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

const Edit = (props) => {
  const blockProps = useBlockProps();

  const { clientId, isSelected } = props;
  const innerBlocks = useSelect(
    (select) => select("core/block-editor").getBlock(clientId).innerBlocks
  );

  useEffect(() => {
    if (isSelected) {
      // The Widgets editor has no core/edit-post store.
      dispatch("core/edit-post")?.openGeneralSidebar?.("edit-post/block");
    }
  }, [isSelected]);

  dispatch("core/block-editor").setTemplateValidity(true);

  const insertBlockType = (type) => {
    const block = createBlock(type === "bpgb/panorama" ? "bpgb/panorama" : `panorama/${type}`);
    return dispatch("core/block-editor").insertBlock(block, 0, clientId);
  };

  const appenderToUse = () => {
    if (innerBlocks.length === 0) {
      return <InnerBlocks.ButtonBlockAppender />;
    } else {
      return false;
    }
  };

  if (!innerBlocks?.length) {
    return (
      <div {...blockProps}>
        <div className="bpl-panorama-editor">
          <h2 className="panorama-title">{__('Choose a viewer', 'panorama')}</h2>
          <div className="panorama-buttons">
            <button
              className="panorama-button image-3d"
              onClick={() => {
                insertBlockType("image-3d");
              }}
            >
              <span className="icon">🧊</span>
              <span className="text">{__('Image 3D', 'panorama')}</span>
            </button>
            <button
              className="panorama-button image-360"
              onClick={() => {
                insertBlockType("image-360");
              }}
            >
              <span className="icon">🌐</span>
              <span className="text">{__('Image 360°', 'panorama')}</span>
            </button>

            <button
              className="panorama-button video"
              onClick={() => {
                insertBlockType("video");
              }}
            >
              <span className="icon">🎥</span>
              <span className="text">{__('Video', 'panorama')}</span>
            </button>
            <button
              className="panorama-button video-360"
              onClick={() => {
                insertBlockType("video-360");
              }}
            >
              <span className="icon">🎬</span>
              <span className="text">{__('Video 360°', 'panorama')}</span>
            </button>
            <button
              className="panorama-button google-street"
              onClick={() => {
                insertBlockType("google-street");
              }}
            >
              <span className="icon">🗺️</span>
              <span className="text">{__('Google Street', 'panorama')}</span>
            </button>
            <button
              className="panorama-button gutenberg-block"
              onClick={() => {
                insertBlockType("bpgb/panorama");
              }}
            >
              <span className="icon">🌄</span>
              <span className="text">{__('Panorama Gutenberg block', 'panorama')}</span>
            </button>
          </div>
          <InnerBlocks
            templateLock={false}
            allowedBlocks={[
              "panorama/image-360",
              "panorama/image-3d",
              "panorama/video",
              "panorama/video-360",
              "panorama/google-street",
              "panorama/virtual-tour",
              "bpgb/panorama"
            ]}
            renderAppender={() => false}
          />
        </div>
      </div>
    );
  }

  return (
    <div {...blockProps}>
      <InnerBlocks
        templateLock={false}
        allowedBlocks={[
          "panorama/image-360",
          "panorama/image-3d",
          "panorama/video",
          "panorama/video-360",
          "panorama/google-street",
          "bpgb/panorama",
        ]}
        renderAppender={() => appenderToUse()}
      />
    </div>
  );
};
export default Edit;
