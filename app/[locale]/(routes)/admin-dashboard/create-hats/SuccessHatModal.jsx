"use client";

import ModalContainer from "../../../components/containers/ModalContainer";
import ProductCard, {
  PRODUCT_CARD_VARIANTS,
} from "../../../components/containers/ProductCard";

export default function SuccessHatModal({ isOpen, onClose, hat }) {
  if (!hat) return null;

  return (
    <ModalContainer
      isOpen={isOpen}
      onClose={onClose}
      title="Hat created"
      maxWidth="max-w-7xl"
    >
      <div className="success-hat-modal">
        <div className="success-hat-modal__header">
          <p className="text-xs font-black uppercase text-gold">
            Product card showcase
          </p>
          <h3 className="text-2xl font-black text-cream">{hat.name}</h3>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PRODUCT_CARD_VARIANTS.map((variant) => (
            <ProductCard key={variant} hat={hat} variant={variant} />
          ))}
        </div>
      </div>
    </ModalContainer>
  );
}
