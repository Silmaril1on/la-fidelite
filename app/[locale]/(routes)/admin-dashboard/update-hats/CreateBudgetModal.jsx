"use client";

import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";
import ModalContainer from "@/app/[locale]/components/containers/ModalContainer";
import Spinner from "@/app/[locale]/components/elements/Spinner";
import Input from "@/app/[locale]/components/forms/Input";
import TextArea from "@/app/[locale]/components/forms/TextArea";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import {
  createHatBudget,
  fetchHatBudget,
} from "@/app/[locale]/lib/services/hats/hadBudget";

const emptyMaterial = () => ({
  name: "",
  unit_cost: "",
  weight_cost: "",
});

const initialValues = {
  base_hat_cost: "",
  base_hat_weight_cost: "",
  bag_size: "SM",
  bag_cost: "",
  bag_sticker_cost: "",
  notes: "",
};

const budgetFormConfig = [
  {
    name: "base_hat_cost",
    label: "Base hat cost",
    placeholder: "Example: 45",
    inputMode: "decimal",
  },
  {
    name: "base_hat_weight_cost",
    label: "Base hat weight cost",
    placeholder: "Example: 8",
    inputMode: "decimal",
  },
  {
    name: "bag_size",
    label: "Bag size",
    component: "select",
    options: ["SM", "XL"],
  },
  {
    name: "bag_cost",
    label: "Bag cost",
    placeholder: "Example: 2.5",
    inputMode: "decimal",
  },
  {
    name: "bag_sticker_cost",
    label: "Bag sticker cost",
    placeholder: "Example: 0.75",
    inputMode: "decimal",
  },
];

const materialFormConfig = [
  {
    name: "name",
    label: "Name",
    placeholder: "Example: scarf",
  },
  {
    name: "unit_cost",
    label: "Unit cost",
    placeholder: "Example: 33",
    inputMode: "decimal",
  },
  {
    name: "weight_cost",
    label: "Weight cost",
    placeholder: "Example: 22",
    inputMode: "decimal",
  },
];

const stringifyValue = (value) =>
  value === null || value === undefined ? "" : String(value);

const valuesFromBudget = (budget) => {
  if (!budget) return initialValues;

  return {
    base_hat_cost: stringifyValue(budget.base_hat_cost),
    base_hat_weight_cost: stringifyValue(budget.base_hat_weight_cost),
    bag_size: budget.bag_size || "SM",
    bag_cost: stringifyValue(budget.bag_cost),
    bag_sticker_cost: stringifyValue(budget.bag_sticker_cost),
    notes: budget.notes || "",
  };
};

const materialsFromBudget = (budget) =>
  Array.isArray(budget?.materials) && budget.materials.length
    ? budget.materials.map((material) => ({
        name: material.name || "",
        unit_cost: stringifyValue(material.unit_cost),
        weight_cost: stringifyValue(material.weight_cost),
      }))
    : [emptyMaterial()];

export default function CreateBudgetModal({ hat, isOpen, onClose, onSaved }) {
  const dispatch = useDispatch();
  const [values, setValues] = useState(initialValues);
  const [materials, setMaterials] = useState([emptyMaterial()]);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingBudget, setIsLoadingBudget] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen || !hat?.id) return;

    let isMounted = true;

    const hydrateBudget = async () => {
      setError("");

      if (hat.budget) {
        setValues(valuesFromBudget(hat.budget));
        setMaterials(materialsFromBudget(hat.budget));
        return;
      }

      setValues(initialValues);
      setMaterials([emptyMaterial()]);
      setIsLoadingBudget(true);

      try {
        const result = await fetchHatBudget(hat.id);
        const budget = result.budget;

        if (!isMounted) return;

        setValues(valuesFromBudget(budget));
        setMaterials(materialsFromBudget(budget));
      } catch (loadError) {
        if (isMounted) {
          setError(loadError.message);
        }
      } finally {
        if (isMounted) {
          setIsLoadingBudget(false);
        }
      }
    };

    hydrateBudget();

    return () => {
      isMounted = false;
    };
  }, [hat, isOpen]);

  const updateValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
  };

  const updateMaterial = (index, name, value) => {
    setMaterials((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [name]: value } : item,
      ),
    );
  };

  const addMaterial = () => {
    setMaterials((current) => [...current, emptyMaterial()]);
  };

  const removeMaterial = (index) => {
    setMaterials((current) =>
      current.length === 1
        ? [emptyMaterial()]
        : current.filter((_, itemIndex) => itemIndex !== index),
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!hat?.id) return;

    setIsSaving(true);
    setError("");

    try {
      const result = await createHatBudget({
        hat_id: hat.id,
        ...values,
        materials,
      });

      dispatch(
        toastStateFromRedux({
          type: "success",
          msg: "Hat budget is saved successfully.",
        }),
      );
      onSaved?.(result.budget);
      onClose?.();
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title={hat?.name ? `Budget for ${hat.name}` : "Create budget"}
      maxWidth="max-w-5xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <div
            className={`space-y-4 transition-opacity duration-200 ${
              isLoadingBudget ? "pointer-events-none opacity-45" : ""
            }`}
          >
            <div className="grid gap-3 md:grid-cols-3">
              {budgetFormConfig.map((field) =>
                field.component === "select" ? (
                  <div key={field.name} className="flex flex-col">
                    <label className="mb-1 text-sm font-light text-cream">
                      {field.label}
                    </label>
                    <select
                      value={values[field.name]}
                      disabled={isLoadingBudget}
                      onChange={(event) =>
                        updateValue(field.name, event.target.value)
                      }
                      className="w-full rounded-sm bg-chino px-4 py-2 text-sm text-chocolate outline-none disabled:cursor-wait disabled:opacity-70"
                    >
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <Input
                    key={field.name}
                    label={field.label}
                    placeholder={field.placeholder}
                    inputMode={field.inputMode}
                    disabled={isLoadingBudget}
                    value={values[field.name]}
                    onChange={(event) =>
                      updateValue(field.name, event.target.value)
                    }
                  />
                ),
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-bold uppercase text-chocolate">
                Materials
              </h3>
              {materials.map((material, index) => (
                <div key={index} className="grid gap-2 md:grid-cols-3">
                  {materialFormConfig.map((field) => (
                    <Input
                      key={`${index}-${field.name}`}
                      label={field.label}
                      placeholder={field.placeholder}
                      inputMode={field.inputMode}
                      disabled={isLoadingBudget}
                      value={material[field.name]}
                      actionIcon={
                        field.name === "name" ? (
                          <FiTrash2 aria-hidden="true" />
                        ) : field.name === "weight_cost" &&
                          index === materials.length - 1 ? (
                          <FiPlus aria-hidden="true" />
                        ) : null
                      }
                      actionLabel={
                        field.name === "name"
                          ? "Remove material"
                          : field.name === "weight_cost" &&
                              index === materials.length - 1
                            ? "Add material"
                            : undefined
                      }
                      actionVariant={
                        field.name === "name" ? "danger" : "default"
                      }
                      onActionClick={
                        field.name === "name"
                          ? () => removeMaterial(index)
                          : field.name === "weight_cost" &&
                              index === materials.length - 1
                            ? addMaterial
                            : undefined
                      }
                      onChange={(event) =>
                        updateMaterial(index, field.name, event.target.value)
                      }
                    />
                  ))}
                </div>
              ))}
            </div>

            <TextArea
              label="Notes"
              placeholder="Add supplier notes, shipping details, or cost assumptions."
              value={values.notes}
              disabled={isLoadingBudget}
              onChange={(event) => updateValue("notes", event.target.value)}
              rows={4}
            />
          </div>

          {isLoadingBudget && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-md bg-primary-bg/45 backdrop-blur-[1px]">
              <Spinner label="Loading budget" showLabel />
            </div>
          )}
        </div>

        {error && <p className="text-sm font-bold text-crimson">{error}</p>}

        <div className="flex justify-end">
          <Button
            type="submit"
            text="Save budget"
            loading={isSaving || isLoadingBudget}
            loadingText={isLoadingBudget ? "Loading" : "Saving"}
          />
        </div>
      </form>
    </ModalContainer>
  );
}
