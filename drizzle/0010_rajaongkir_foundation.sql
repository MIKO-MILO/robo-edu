-- ================================================================
-- 0010_rajaongkir_foundation.sql
-- ----------------------------------------------------------------
-- Integrasi RajaOngkir (Komerce Shipping Cost API V2):
--   * user_addresses.destination_id / destination_label — id wilayah
--     RajaOngkir (tingkat kecamatan/kelurahan) untuk perhitungan ongkir.
--   * shipping_providers.code — kode kurir RajaOngkir (jne, jnt, dst).
--
-- Idempoten: kolom/index yang sudah ada akan di-skip oleh script apply.
-- ================================================================

ALTER TABLE `user_addresses`
  ADD COLUMN `destination_id` INT NULL AFTER `postal_code`,
  ADD COLUMN `destination_label` VARCHAR(255) NULL AFTER `destination_id`;

ALTER TABLE `shipping_providers`
  ADD COLUMN `code` VARCHAR(30) NULL AFTER `name`;

CREATE UNIQUE INDEX `shipping_providers_code_unique`
  ON `shipping_providers` (`code`);

-- Backfill kode kurir untuk provider hasil seed agar tidak perlu re-seed.
UPDATE `shipping_providers` SET `code` = 'jne' WHERE `id` = 'provider-jne-001';
UPDATE `shipping_providers` SET `code` = 'jnt' WHERE `id` = 'provider-jnt-001';
UPDATE `shipping_providers` SET `code` = 'sicepat' WHERE `id` = 'provider-sicepat-001';
UPDATE `shipping_providers` SET `code` = 'anteraja' WHERE `id` = 'provider-anteraja-001';
UPDATE `shipping_providers` SET `code` = 'pos' WHERE `id` = 'provider-pos-001';
