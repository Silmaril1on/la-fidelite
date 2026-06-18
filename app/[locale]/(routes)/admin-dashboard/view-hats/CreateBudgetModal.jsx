"use client";

import { useState } from "react";
import { useDispatch } from "react-redux";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import Button from "@/app/[locale]/components/buttons/Button";
import ModalContainer from "@/app/[locale]/components/containers/ModalContainer";
import Input from "@/app/[locale]/components/forms/Input";
import TextArea from "@/app/[locale]/components/forms/TextArea";
import { toastStateFromRedux } from "@/app/[locale]/lib/features/toastSlice";
import { createHatBudget } from "@/app/[locale]/lib/services/hats/hadBudget";

const emptyMaterial = () => ({
  name: "",
  unit_cost: "",
  weight_cost: "",
});

export default function CreateBudgetModal({ hat, isOpen, onClose, onSaved }) {
  const dispatch = useDispatch();
  const [values, setValues] = useState({
    base_hat_cost: "",
    base_hat_weight_cost: "",
    bag_size: "SM",
    bag_cost: "",
    bag_sticker_cost: "",
    notes: "",
  });
  const [materials, setMaterials] = useState([emptyMaterial()]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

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
      title={hat?.name ? `Create budget for ${hat.name}` : "Create budget"}
      maxWidth="max-w-5xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-3 md:grid-cols-3">
          <Input
            label="Base hat cost"
            placeholder="Example: 45"
            type="number"
            min="0"
            step="0.01"
            value={values.base_hat_cost}
            onChange={(event) => updateValue("base_hat_cost", event.target.value)}
          />
          <Input
            label="Base hat weight cost"
            placeholder="Example: 8"
            type="number"
            min="0"
            step="0.01"
            value={values.base_hat_weight_cost}
            onChange={(event) =>
              updateValue("base_hat_weight_cost", event.target.value)
            }
          />
          <div className="flex flex-col">
            <label className="mb-1 text-sm font-light text-cream">
              Bag size
            </label>
            <select
              value={values.bag_size}
              onChange={(event) => updateValue("bag_size", event.target.value)}
              className="w-full rounded-sm bg-chino px-4 py-2 text-sm text-chocolate outline-none"
            >
              <option value="SM">SM</option>
              <option value="XL">XL</option>
            </select>
          </div>
          <Input
            label="Bag cost"
            placeholder="Example: 2.5"
            type="number"
            min="0"
            step="0.01"
            value={values.bag_cost}
            onChange={(event) => updateValue("bag_cost", event.target.value)}
          />
          <Input
            label="Bag sticker cost"
            placeholder="Example: 0.75"
            type="number"
            min="0"
            step="0.01"
            value={values.bag_sticker_cost}
            onChange={(event) =>
              updateValue("bag_sticker_cost", event.target.value)
            }
          />
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-bold uppercase text-chocolate">
            Materials
          </h3>
          {materials.map((material, index) => (
            <div key={index} className="grid gap-2 md:grid-cols-3">
              <Input
                label="Name"
                placeholder="Example: scarf"
                value={material.name}
                actionIcon={<FiTrash2 aria-hidden="true" />}
                actionLabel="Remove material"
                actionVariant="danger"
                onActionClick={() => removeMaterial(index)}
                onChange={(event) =>
                  updateMaterial(index, "name", event.target.value)
                }
              />
              <Input
                label="Unit cost"
                placeholder="Example: 33"
                type="number"
                min="0"
                step="0.01"
                value={material.unit_cost}
                onChange={(event) =>
                  updateMaterial(index, "unit_cost", event.target.value)
                }
              />
              <Input
                label="Weight cost"
                placeholder="Example: 22"
                type="number"
                min="0"
                step="0.01"
                value={material.weight_cost}
                actionIcon={
                  index === materials.length - 1 ? (
                    <FiPlus aria-hidden="true" />
                  ) : null
                }
                actionLabel="Add material"
                onActionClick={
                  index === materials.length - 1 ? addMaterial : undefined
                }
                onChange={(event) =>
                  updateMaterial(index, "weight_cost", event.target.value)
                }
              />
            </div>
          ))}
        </div>

        <TextArea
          label="Notes"
          placeholder="Add supplier notes, shipping details, or cost assumptions."
          value={values.notes}
          onChange={(event) => updateValue("notes", event.target.value)}
          rows={4}
        />

        {error && <p className="text-sm font-bold text-crimson">{error}</p>}

        <div className="flex justify-end">
          <Button
            type="submit"
            text="Save budget"
            loading={isSaving}
            loadingText="Saving"
          />
        </div>
      </form>
    </ModalContainer>
  );
}
