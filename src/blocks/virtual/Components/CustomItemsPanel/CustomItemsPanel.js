import { Button, Dashicon, Flex, PanelBody, PanelRow } from "@wordpress/components";
import { __ } from "@wordpress/i18n";
import Sortable from "./Sortable";
import { copyIcon } from "../../../../../../bpl-tools/utils/icons";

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
    design = "single",
    title = "",
    ...restProps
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
        // A copy needs its own scene name, or hotspots and the scene list mix up the two.
        { ...items[index], tour_id: newItem.tour_id },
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

  const props = {
    attributes,
    setAttributes,
    clientId,
    arrKey,
    ItemSettings,
    removeItem,
    duplicateItem,
    itemLabel,
    activeIndex,
    setActiveIndex,
    title,
    ...restProps,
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
      {"single" === design && undefined !== activeIndex && (
        <>
          <h3 className="bplItemTitle">
            {`${itemLabel} ${activeIndex + 1}:`}
          </h3>

          <ItemSettings {...itemProps} index={activeIndex} />

          <ItemAction
            items={items}
            index={activeIndex}
            duplicateItem={duplicateItem}
            removeItem={removeItem}
          />
        </>
      )}

      {"all" === design &&
        items.map((item, index) => {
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

      {"sortable" === design && <Sortable {...props} />}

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
