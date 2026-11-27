import { useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import {
  BrandFormError,
  BrandFormModal,
  BrandFormSuccess,
  brandSubmitClass,
} from "./forms/BrandFormModal";

/** 기도의 집. 제출 내용은 신청 내역의 "기도 요청"(formType=prayer)으로 저장됩니다. 근거: 2차 결정 Q6 */
export default function PrayerRequestModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [prayerName, setPrayerName] = useState("");
  const [prayerContact, setPrayerContact] = useState("");
  const [prayerTopic, setPrayerTopic] = useState("영적 성장 및 믿음");
  const [prayerContent, setPrayerContent] = useState("");

  const submit = useMutation({
    mutationFn: () =>
      api.post("/form-submissions", {
        formType: "prayer",
        fieldData: {
          작성방식: isAnonymous ? "무기명" : "기명",
          이름: isAnonymous ? "익명" : prayerName,
          연락처: prayerContact,
          기도분야: prayerTopic,
          기도내용: prayerContent,
        },
      }),
    onSuccess: () => {
      setIsSubmitted(true);
      setPrayerName("");
      setPrayerContact("");
      setPrayerTopic("영적 성장 및 믿음");
      setPrayerContent("");
    },
  });

  const handlePrayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submit.mutate();
  };

  const close = () => {
    onClose();
    setIsSubmitted(false);
    submit.reset();
  };

  return (
    <BrandFormModal
      open={open}
      onClose={close}
      title="기도의 집"
      subtitle="마음의 기도 제목을 보내주시면 함께 기도하겠습니다."
    >
      {isSubmitted ? (
        <BrandFormSuccess
          title="소중한 기도가 접수되었습니다"
          message="익명 또는 남겨주신 마음 그대로, 영신교회 교역자들이 소중히 마음을 모아 기도하겠습니다."
          onClose={close}
        />
      ) : (
                  <form onSubmit={handlePrayerSubmit} className="space-y-5">
                    {/* Anonymous Toggle */}
                    <div>
                      <label className="text-xs font-semibold text-brand-brown/70 block mb-2">작성 방식</label>
                      <div className="grid grid-cols-2 gap-2 bg-brand-gold/10 p-1.5 rounded-2xl">
                        <button
                          type="button"
                          onClick={() => setIsAnonymous(true)}
                          className={`py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${isAnonymous
                              ? 'bg-brand-brown text-white shadow-md'
                              :'text-brand-brown/60 hover:text-brand-brown'
                            }`}
                        >
                          무기명 (익명 기재)
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsAnonymous(false)}
                          className={`py-2.5 px-4 rounded-xl text-xs font-semibold transition-all ${!isAnonymous
                              ? 'bg-brand-brown text-white shadow-md'
                              :'text-brand-brown/60 hover:text-brand-brown'
                            }`}
                        >
                          기명 (이름 기재)
                        </button>
                      </div>
                    </div>

                    {/* Name field (conditional) */}
                    {!isAnonymous&&(
                      <motion.div
                        initial={{ opacity: 0,y: -10 }}
                        animate={{ opacity: 1,y: 0 }}
                        className="space-y-1.5"
                      >
                        <label className="text-xs font-semibold text-brand-brown/70 block">이름</label>
                        <input
                          type="text"
                          required={!isAnonymous}
                          value={prayerName}
                          onChange={(e) => setPrayerName(e.target.value)}
                          placeholder="기도요청자 성함을 입력해 주세요"
                          className="w-full bg-white border border-brand-gold/20 rounded-2xl px-4 py-3 text-sm text-brand-brown focus:outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/20 transition-all placeholder:text-brand-brown/30"
                        />
                      </motion.div>
                    )}

                    {/* Contact field */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-brand-brown/70 block flex justify-between">
                        <span>연락처</span>
                        <span className="text-brand-brown/40 font-normal text-2xs">답변이나 기도가 필요한 경우 기재</span>
                      </label>
                      <input
                        type="tel"
                        value={prayerContact}
                        onChange={(e) => setPrayerContact(e.target.value)}
                        placeholder="예: 010-1234-5678"
                        className="w-full bg-white border border-brand-gold/20 rounded-2xl px-4 py-3 text-sm text-brand-brown focus:outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/20 transition-all placeholder:text-brand-brown/30"
                      />
                    </div>

                    {/* Prayer Topic Selector */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-brand-brown/70 block">기도 분야</label>
                      <select
                        value={prayerTopic}
                        onChange={(e) => setPrayerTopic(e.target.value)}
                        className="w-full bg-white border border-brand-gold/20 rounded-2xl px-4 py-3 text-sm text-brand-brown focus:outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/20 transition-all cursor-pointer"
                      >
                        <option value="영적 성장 및 믿음">영적 성장 및 믿음</option>
                        <option value="가정과 자녀">가정과 자녀</option>
                        <option value="건강 및 치유">건강 및 치유</option>
                        <option value="직장과 사업/진로">직장과 사업/진로</option>
                        <option value="기타 기도제목">기타 기도제목</option>
                      </select>
                    </div>

                    {/* Prayer Content */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-brand-brown/70 block">기도 내용</label>
                      <textarea
                        required
                        rows={4}
                        value={prayerContent}
                        onChange={(e) => setPrayerContent(e.target.value)}
                        placeholder="함께 기도가 필요한 고충이나 소중한 기도제목을 적어주세요. 저희 동역자들이 함께 간절히 기도하겠습니다."
                        className="w-full bg-white border border-brand-gold/20 rounded-2xl px-4 py-3 text-sm text-brand-brown focus:outline-none focus:border-brand-sage focus:ring-1 focus:ring-brand-sage/20 transition-all resize-none placeholder:text-brand-brown/30 text-xs sm:text-sm"
                      />
                    </div>

                    <BrandFormError message={submit.isError ? "보내지 못했습니다. 잠시 후 다시 시도해 주세요." : null} />

                    {/* Submit Button */}
                    <button type="submit" disabled={submit.isPending} className={brandSubmitClass}>
                      <Heart className="w-4 h-4 fill-white text-white" />
                      {submit.isPending ? "보내는 중…" : "기도 요청하기"}
                    </button>
                  </form>
      )}
    </BrandFormModal>
  );
}
