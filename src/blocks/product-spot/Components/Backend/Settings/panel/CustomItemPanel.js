import { Button, Dashicon, Flex, PanelBody, PanelRow } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import { copyIcon } from "../../../../../../../../bpl-tools/utils/icons";

const CustomItemsPanel = (properties) => {
  const {
    attributes,
    setAttributes,
    clientId,
    arrKey,
    newItem,
    ItemSettings,
    itemLabel = "Item",
    activeIndex,
    setActiveIndex,
  } = properties;

  const items = attributes[arrKey];

  const addNewItem = () => {
    setAttributes({ [arrKey]: [...items, newItem] });

    setActiveIndex && setActiveIndex(items.length);
  };

  const duplicateItem = (e, index) => {
    e.preventDefault();

    setAttributes({
      [arrKey]: [
        ...items.slice(0, index),
        // A copy needs its own id, or both open and move together.
        { ...items[index], id: newItem.id },
        ...items.slice(index),
      ],
    });

    setActiveIndex && setActiveIndex(index + 1);
  };

  const removeItem = (e, index) => {
    e.preventDefault();

    setAttributes({
      [arrKey]: [...items.slice(0, index), ...items.slice(index + 1)],
    });

    setActiveIndex && setActiveIndex(0 === index ? 0 : index - 1);
  };


  const itemProps = {
    attributes,
    setAttributes,
    clientId,
    arrKey,
    setActiveIndex,
  };

  return (
    <>
      { items.map((_item, index) => {
          return (
            <PanelBody
              key={index}
              className="bPlPanelBody itemPanelBody"
              title={`${itemLabel} ${index + 1}:`}
              initialOpen={
                activeIndex
                  ? activeIndex === index
                    ? true
                    : false
                  : 0 !== index
                  ? false
                  : true
              }
            >
              <ItemSettings {...itemProps} index={index} />

              <ItemAction
                items={items}
                index={index}
                duplicateItem={duplicateItem}
                removeItem={removeItem}
              />
            </PanelBody>
          );
        })}

       <Flex justify="center" className="addItem bPlMT15">
        <Button
          variant="primary"
          label={__("Add New", "panorama") + " " + itemLabel}
          onClick={addNewItem}
        >
          <Dashicon icon="plus" />
          {__("Add New", "panorama") + " " + itemLabel}
        </Button>
      </Flex>
    </>
  );
};

export default CustomItemsPanel;

const ItemAction = ({ items, index, duplicateItem, removeItem }) => (
  <PanelRow className="itemAction bPlMT20 bPlMB15">
    <Button
      className="duplicateItem"
      label={__("Duplicate", "panorama")}
      onClick={(e) => duplicateItem(e, index)}
    >
      {copyIcon}
      {__("Duplicate", "panorama")}
    </Button>

    {1 < items?.length && (
      <Button
        className="removeItem"
        label={__("Remove", "panorama")}
        onClick={(e) => removeItem(e, index)}
      >
        <Dashicon icon="no" />
        {__("Remove", "panorama")}
      </Button>
    )}
  </PanelRow>
);
