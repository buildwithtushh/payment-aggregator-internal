import React from "react";
import { Autocomplete, TextField, Checkbox, Chip, Box, Typography, createFilterOptions } from "@mui/material";
import { CheckBox, CheckBoxOutlineBlank, AddCircleOutline } from "@mui/icons-material";
import TextFieldLabel from '&src/components/Label';

const icon = <CheckBoxOutlineBlank fontSize="small" />;
const checkedIcon = <CheckBox fontSize="small" />;
const defaultFilter = createFilterOptions();

const AutocompleteDropdown = ({
  id,
  name,
  label,
  options = [],
  multiple = false,
  limitTags = 2,
  value,
  setFieldValue,
  setFieldTouched,
  handleBlur,
  touched,
  errors,
  required,
  creatable = true,
  onNewOptionCreated,
  disabled = false,
  sx = {},
  ...rest
}) => {
  const isDisabled = Boolean(disabled);
  return (
    <Autocomplete
      fullWidth
      multiple={multiple}
      limitTags={limitTags}
      disablePortal
      size="small"
      disabled={isDisabled}
      disableCloseOnSelect={multiple}
      options={options}
      value={value || (multiple ? [] : null)}
      freeSolo={creatable}
      filterOptions={(opts, params) => {
        const filtered = defaultFilter(opts, params);
        const { inputValue } = params;
        const trimmed = inputValue.trim();

        const isExisting = opts.some((option) => {
          const optStr = typeof option === "string" ? option : option.label || "";
          return optStr.toLowerCase() === trimmed.toLowerCase();
        });

        if (creatable && trimmed !== "" && !isExisting) {
          filtered.push(`+ Add "${trimmed}"`);
        }

        return filtered;
      }}
      onChange={(event, newValue) => {
        if (multiple && Array.isArray(newValue)) {
          const cleanedValues = newValue.map((item) => {
            if (typeof item === "string" && item.startsWith('+ Add "') && item.endsWith('"')) {
              const raw = item.slice(7, -1);
              if (onNewOptionCreated) onNewOptionCreated(raw);
              return raw;
            }
            return item;
          });
          setFieldValue(name, cleanedValues);
        } else {
          let finalVal = newValue;
          if (typeof newValue === "string" && newValue.startsWith('+ Add "') && newValue.endsWith('"')) {
            finalVal = newValue.slice(7, -1);
            if (onNewOptionCreated) onNewOptionCreated(finalVal);
          } else if (newValue && typeof newValue === "object" && newValue.inputValue) {
            finalVal = newValue.inputValue;
            if (onNewOptionCreated) onNewOptionCreated(finalVal);
          }
          setFieldValue(name, finalVal || "");
        }
      }}
      onBlur={(event) => {
        if (setFieldTouched && name) setFieldTouched(name, true);
        if (handleBlur) handleBlur(event);
      }}
      renderTags={
        multiple
          ? (tagValue, getTagProps) =>
              tagValue.map((option, index) => {
                const { key: _tagKey, ...tagProps } = getTagProps({ index });
                return (
                  <Chip
                    {...tagProps}
                    key={option}
                    size="small"
                    disabled={isDisabled}
                    label={option}
                    sx={{
                      bgcolor: isDisabled ? "#e2e8f0" : "#e0f2fe",
                      color: isDisabled ? "#475569" : "#0369a1",
                      fontWeight: 700,
                      fontSize: "11.5px",
                      m: "2px",
                      border: `1px solid ${isDisabled ? "#cbd5e1" : "#bae6fd"}`,
                      "& .MuiChip-deleteIcon": {
                        display: isDisabled ? "none" : undefined,
                        color: "#0284c7",
                        fontSize: "14px",
                        "&:hover": { color: "#0369a1" },
                      },
                    }}
                  />
                );
              })
          : undefined
      }
      renderOption={(props, option, { selected }) => {
        const { key: _optKey, ...liProps } = props;
        const isCreateOption = typeof option === "string" && option.startsWith('+ Add "');
        if (isCreateOption) {
          return (
            <li {...liProps} key={option} style={{ color: "#176FC1", fontWeight: 700, backgroundColor: "#f0f9ff" }}>
              <AddCircleOutline fontSize="small" sx={{ mr: 1, color: "#176FC1" }} />
              {option}
            </li>
          );
        }

        if (multiple) {
          return (
            <li {...liProps} key={option}>
              <Checkbox
                icon={icon}
                checkedIcon={checkedIcon}
                style={{ marginRight: 8 }}
                checked={selected}
              />
              {option}
            </li>
          );
        }

        return (
          <li {...liProps} key={option}>
            {option}
          </li>
        );
      }}
      renderInput={(params) => (
        <>
          {label ? <TextFieldLabel label={label} required={required} /> : null}
          <TextField
            fullWidth
            {...params}
            id={id || params.id || name}
            name={name}
            disabled={isDisabled}
            placeholder={label ? `Select or type ${label}` : "Select or type to add..."}
            error={touched?.[name] && Boolean(errors?.[name])}
            helperText={touched?.[name] && errors?.[name]}
            sx={{
              "& .MuiOutlinedInput-root": {
                borderRadius: "8px",
                bgcolor: isDisabled ? "#f1f5f9" : "#ffffff",
                minHeight: "40px",
                padding: multiple ? "3px 8px !important" : undefined,
                cursor: isDisabled ? "not-allowed" : undefined,
                "&.Mui-disabled": {
                  bgcolor: "#f1f5f9",
                  "& fieldset": { borderColor: "#cbd5e1" },
                  "& input": {
                    color: "#475569",
                    WebkitTextFillColor: "#475569",
                    cursor: "not-allowed",
                  },
                },
              },
            }}
          />
        </>
      )}
      sx={sx}
      {...rest}
    />
  );
};

export default AutocompleteDropdown;
