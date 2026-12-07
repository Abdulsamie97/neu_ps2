# Systemcode, Treiber und Sicherheit

> Automatisch aus dem lokalen Verzeichnis `verifast-26.01` erzeugt. Fachliche Einordnung: `scripts/verifast-catalog-data.mjs`. Keine Ausführung oder neue Verifikation behauptet.

[Alle Themen](../KATALOG.md) · [Lesehilfe und Grenzen](../README.md)

Kernel-Schnittstellen, USB-Treiber, kryptografische Protokolle und ein Heartbleed-Fallbeispiel.

**233 Dateien: 86 Programmquellen, 147 Begleitdateien.**

Dateispezifische Typ-/Funktionsnamen und Stichworte sind eine textheuristische Orientierung, kein vollständiger AST und keine Liste bewiesener Eigenschaften. Ein Strich bei Hinweisen bedeutet nur: keine der erfassten Textmarkierungen gefunden.

## Kryptografische Protokolle

Bereich: `examples/crypto_ccs`

Symbolisches Modell, annotierte mbedTLS-/PolarSSL-Schnittstellen, Angreifer und konkrete Protokollimplementierungen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/crypto_ccs/annotated_api/attacker.c](../../../verifast-26.01/examples/crypto_ccs/annotated_api/attacker.c) | Typen: havege_state. Funktionen/Methoden: close_havege_util, open_havege_util, get_random_bytes, attacker_send_data, attacker_send_concatenation, attacker_send_split, attacker_send_random, …. Stichworte: Verträge, Invarianten, Prädikate, Lemmas, Fixpunkte, Allokation. | — |
| [examples/crypto_ccs/annotated_api/havege_util.c](../../../verifast-26.01/examples/crypto_ccs/annotated_api/havege_util.c) | Funktionen/Methoden: r_int, r_u_int. Stichworte: Verträge. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/auxiliary_definitions.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/auxiliary_definitions.c) | Stichworte: Verträge, Prädikate, Lemmas, Fixpunkte. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/ccs.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/ccs.c) | Funktionen/Methoden: public_cs_to_ccs, cs_to_ccs_length, cs_to_ccs_append, cs_to_ccs_take, cs_to_ccs_drop, c_to_cc_inj, cs_to_ccs_inj, …. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/cryptogram.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/cryptogram.c) | Funktionen/Methoden: cryptogram, cryptogram_inv, cryptogram_limits. Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/cryptogram_levels.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/cryptogram_levels.c) | Funktionen/Methoden: cg_level_ccs_max, cg_level_ccs_pay. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/identifiers.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/identifiers.c) | Funktionen/Methoden: equal_identifiers, write_identifier, check_identifier. Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/interpret.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/interpret.c) | Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/memcmp.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/memcmp.c) | Funktionen/Methoden: memcmp_append0, memcmp_append. Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/public_chars.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/public_chars.c) | Funktionen/Methoden: public_cs, public_chars, public_ccs, public_cryptogram, public_ccs_split, public_ccs_join, cs_to_ccs_crypto_chars. Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/zeroize.c](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/zeroize.c) | Funktionen/Methoden: zeroize. | — |
| [examples/crypto_ccs/protocols/auth_enc/auth_enc.c](../../../verifast-26.01/examples/crypto_ccs/protocols/auth_enc/auth_enc.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/auth_enc/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/auth_enc/main_app.c) | Typen: auth_enc_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/dummy/dummy.c](../../../verifast-26.01/examples/crypto_ccs/protocols/dummy/dummy.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge. | — |
| [examples/crypto_ccs/protocols/dummy/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/dummy/main_app.c) | Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten. | assume im Text |
| [examples/crypto_ccs/protocols/enc_and_hmac/enc_and_hmac.c](../../../verifast-26.01/examples/crypto_ccs/protocols/enc_and_hmac/enc_and_hmac.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/enc_and_hmac/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/enc_and_hmac/main_app.c) | Typen: enc_and_hmac_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/enc_then_hmac/enc_then_hmac.c](../../../verifast-26.01/examples/crypto_ccs/protocols/enc_then_hmac/enc_then_hmac.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/enc_then_hmac/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/enc_then_hmac/main_app.c) | Typen: enc_then_hmac_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/hmac/hmac.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac/hmac.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/hmac/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac/main_app.c) | Typen: hmac_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/hmac_then_enc/hmac_then_enc.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc/hmac_then_enc.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/hmac_then_enc/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc/main_app.c) | Typen: hmac_then_enc_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/hmac_then_enc_nested/hmac_then_enc_nested.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc_nested/hmac_then_enc_nested.c) | Funktionen/Methoden: receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/hmac_then_enc_nested/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc_nested/main_app.c) | Typen: hmac_then_enc_nested_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/hmac_then_enc_tagged/hmac_then_enc_tagged.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc_tagged/hmac_then_enc_tagged.c) | Funktionen/Methoden: sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/hmac_then_enc_tagged/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc_tagged/main_app.c) | Typen: hmac_then_enc_tagged_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/nsl/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/nsl/main_app.c) | Typen: nsl_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, random_stub_main, main. Stichworte: Verträge, Invarianten. | assume im Text |
| [examples/crypto_ccs/protocols/nsl/nsl.c](../../../verifast-26.01/examples/crypto_ccs/protocols/nsl/nsl.c) | Funktionen/Methoden: random_stub_nsl. Stichworte: Verträge, Prädikate. | — |
| [examples/crypto_ccs/protocols/rpc/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/rpc/main_app.c) | Typen: rpc_args. Funktionen/Methoden: attacker_t, client_t, server_t, main. Stichworte: Verträge, Invarianten. | assume im Text |
| [examples/crypto_ccs/protocols/rpc/rpc.c](../../../verifast-26.01/examples/crypto_ccs/protocols/rpc/rpc.c) | Funktionen/Methoden: client, compute_response, server. Stichworte: Verträge, Prädikate, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/sign/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/sign/main_app.c) | Typen: sign_args. Funktionen/Methoden: attacker_t, sender_t, receiver_t, random_stub_main, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/protocols/sign/sign.c](../../../verifast-26.01/examples/crypto_ccs/protocols/sign/sign.c) | Funktionen/Methoden: random_stub_sign, sender, receiver. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/protocols/yahalom/main_app.c](../../../verifast-26.01/examples/crypto_ccs/protocols/yahalom/main_app.c) | Typen: yahalom_args. Funktionen/Methoden: attacker_t, server_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten. | assume im Text |
| [examples/crypto_ccs/protocols/yahalom/yahalom.c](../../../verifast-26.01/examples/crypto_ccs/protocols/yahalom/yahalom.c) | Funktionen/Methoden: decrypt. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/protocols/dummy_protocol/dummy_protocol.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/dummy_protocol/dummy_protocol.c) | Typen: network_status, item. Funktionen/Methoden: get_random_char, send, receive. Stichworte: Verträge. | Dateioptionen: target:32bit I:../../../crypto_ccs |
| [examples/crypto_ccs/symbolic_model/protocols/dummy_protocol/main_app.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/dummy_protocol/main_app.c) | Typen: dummy_args, keypair, item. Funktionen/Methoden: attacker_t, sender_t, receiver_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text; Dateioptionen: target:32bit I:../../../crypto_ccs |
| [examples/crypto_ccs/symbolic_model/protocols/recursive_otway_rees/main_app.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/recursive_otway_rees/main_app.c) | Typen: ror_args, item, keys, keypair. Funktionen/Methoden: attacker_t, server_t, participant_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/symbolic_model/protocols/recursive_otway_rees/recursive_otway_rees.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/recursive_otway_rees/recursive_otway_rees.c) | Typen: item, keys, network_status, processed_messages. Funktionen/Methoden: get_int, add_key, remove_keys, lookup_key, server_process, server_serialize, server. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/protocols/rpc/main_app.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/rpc/main_app.c) | Typen: rpc_args, item, keypair. Funktionen/Methoden: attacker_t, server_t, client_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/symbolic_model/protocols/rpc/rpc.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/rpc/rpc.c) | Typen: item, network_status. Funktionen/Methoden: client, compute_response, server. Stichworte: Verträge, Prädikate. | assume im Text |
| [examples/crypto_ccs/symbolic_model/protocols/secure_storage/main_app.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/secure_storage/main_app.c) | Typen: ss_args, keypair, item, info. Funktionen/Methoden: attacker_t, receiver_t, sender_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/symbolic_model/protocols/secure_storage/secure_storage.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/secure_storage/secure_storage.c) | Typen: network_status, item. Funktionen/Methoden: app_send, app_receive. Stichworte: Verträge. | — |
| [examples/crypto_ccs/symbolic_model/protocols/secure_storage_asym/main_app.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/secure_storage_asym/main_app.c) | Typen: ss_auth_args, keypair, item, info. Funktionen/Methoden: attacker_t, receiver_t, sender_t, main. Stichworte: Verträge, Invarianten, Allokation. | assume im Text |
| [examples/crypto_ccs/symbolic_model/protocols/secure_storage_asym/secure_storage_asym.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/secure_storage_asym/secure_storage_asym.c) | Typen: network_status, item. Funktionen/Methoden: app_send, app_receive. Stichworte: Verträge. | — |
| [examples/crypto_ccs/symbolic_model/src/asymmetric_authenticated_encryption.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/asymmetric_authenticated_encryption.c) | Typen: item. Stichworte: Verträge. | — |
| [examples/crypto_ccs/symbolic_model/src/asymmetric_encrypted_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/asymmetric_encrypted_item.c) | Typen: item. Funktionen/Methoden: is_asymmetric_encrypted, check_is_asymmetric_encrypted, asym_enc_havege_random_stub, asymmetric_encryption, asymmetric_decryption. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/asymmetric_signature_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/asymmetric_signature_item.c) | Typen: item. Funktionen/Methoden: is_asymmetric_signature, check_is_asymmetric_signature, asym_sig_havege_random_stub, asymmetric_signature. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/attacker.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/attacker.c) | Typen: item, keypair, network_status. Funktionen/Methoden: random_buffer_, random_int_, send_data, send_pair_composed, send_pair_decomposed, send_nonce, increment_and_send_nonce, …. Stichworte: Verträge, Invarianten, Lemmas, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/data_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/data_item.c) | Typen: item. Funktionen/Methoden: is_data, check_is_data, create_data_item, create_data_item_from_int, item_get_data, item_get_data_as_int. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/debug.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/debug.c) | Funktionen/Methoden: debug_print, print_buffer, print_item. Stichworte: Verträge. | — |
| [examples/crypto_ccs/symbolic_model/src/deserialization.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/deserialization.c) | Typen: item. Funktionen/Methoden: parse_pair_item, parse_item, deserialize. Stichworte: Verträge, Lemmas, Fixpunkte, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/general.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/general.c) | Funktionen/Methoden: abort_crypto_lib, malloc_wrapper, write_buffer, chars_of_unbounded_int_bounds, int_of_nat_injective. Stichworte: Verträge, Lemmas, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/hash_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/hash_item.c) | Typen: item. Funktionen/Methoden: is_hash, check_is_hash, create_hash. Stichworte: Verträge, Allokation. | Negativ-/Testmarkierung im Text |
| [examples/crypto_ccs/symbolic_model/src/hmac_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/hmac_item.c) | Typen: item. Funktionen/Methoden: is_hmac, check_is_hmac, create_hmac. Stichworte: Verträge, Allokation. | Negativ-/Testmarkierung im Text |
| [examples/crypto_ccs/symbolic_model/src/invariants.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/invariants.c) | Funktionen/Methoden: retreive_bad_nonce_is_public, crypto_bad_nonce_is_public, retreive_bad_key_is_public, crypto_bad_key_is_public, retreive_public_key_is_public, crypto_public_key_is_public, retreive_bad_private_key_is_public, …. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/crypto_ccs/symbolic_model/src/item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/item.c) | Typen: item. Funktionen/Methoden: item_free, item_clone. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/item_constraints.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/item_constraints.c) | Funktionen/Methoden: well_formed_item_constraints, item_constraints_memcmp, tag_symmetric_enc, item_constraints_injective, item_tag, ic_check_equal, item_check_equal. Stichworte: Verträge, Lemmas, Fixpunkte. | Negativ-/Testmarkierung im Text |
| [examples/crypto_ccs/symbolic_model/src/item_tags.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/item_tags.c) | Funktionen/Methoden: cs_to_ccs_repeat, cs_to_ccs_full_tag, cs_to_ccs_full_tag_for_item, write_tag, check_tag, check_tag2. Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/symbolic_model/src/key_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/key_item.c) | Typen: item, keypair. Funktionen/Methoden: is_symmetric_key, check_is_symmetric_key, check_valid_symmetric_key_item_size, create_symmetric_key, is_public_key, check_is_public_key, is_private_key, …. Stichworte: Verträge, Lemmas, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/key_register.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/key_register.c) | Typen: key_registry, item. Funktionen/Methoden: key_registry_init, clear_key_registry, key_registry_exit, register_public_key, get_public_key. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/network.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/network.c) | Typen: network_status, item. Funktionen/Methoden: network_sleep, network_status_uninitialized, network_connect, network_bind_and_accept, network_bind, network_accept, network_disconnect, …. Stichworte: Verträge, Invarianten, Prädikate, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/nonce_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/nonce_item.c) | Typen: havege_state, item. Funktionen/Methoden: nonces_init, nonces_expose_state, nonces_hide_state, nonces_exit, is_nonce, check_is_nonce, create_nonce, …. Stichworte: Verträge, Prädikate, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/pair_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/pair_item.c) | Typen: item. Funktionen/Methoden: is_pair, check_is_pair, create_pair, pair_get_first, pair_get_second. Stichworte: Verträge, Fixpunkte, Allokation. | Negativ-/Testmarkierung im Text |
| [examples/crypto_ccs/symbolic_model/src/principal_ids.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/principal_ids.c) | Typen: keypair, item. Funktionen/Methoden: principals_initialize, principals_finalize, create_principal, get_polarssl_principals, return_polarssl_principals. Stichworte: Verträge, Prädikate, Lemmas. | — |
| [examples/crypto_ccs/symbolic_model/src/serialization.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/serialization.c) | Funktionen/Methoden: serialize_data, serialize_nonce, serialize_hash, serialize_symmetric_key, serialize_public_key, serialize_private_key, serialize_hmac, …. Stichworte: Verträge, Lemmas. | — |
| [examples/crypto_ccs/symbolic_model/src/symbolic.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/symbolic.c) | Funktionen/Methoden: init_crypto_lib, exit_crypto_lib. Stichworte: Verträge. | — |
| [examples/crypto_ccs/symbolic_model/src/symmetric_encrypted_item.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/symmetric_encrypted_item.c) | Typen: item. Funktionen/Methoden: is_symmetric_encrypted, check_is_symmetric_encrypted, symmetric_encryption, check_valid_symmetric_encrypted_item_size, symmetric_decryption. Stichworte: Verträge, Allokation. | — |
| [examples/crypto_ccs/symbolic_model/src/well_formed.c](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/well_formed.c) | Funktionen/Methoden: well_formed_valid_tag. Stichworte: Verträge, Lemmas, Fixpunkte. | — |
| [examples/crypto_ccs/tools/macro_defines.c](../../../verifast-26.01/examples/crypto_ccs/tools/macro_defines.c) | Funktionen/Methoden: main. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/crypto_ccs/.gitignore](../../../verifast-26.01/examples/crypto_ccs/.gitignore) | Projektbegleitdatei. | — |
| [examples/crypto_ccs/Makefile](../../../verifast-26.01/examples/crypto_ccs/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/crypto_ccs/Makefile.include](../../../verifast-26.01/examples/crypto_ccs/Makefile.include) | Include-Konfiguration. | — |
| [examples/crypto_ccs/README.md](../../../verifast-26.01/examples/crypto_ccs/README.md) | Mitgelieferte Dokumentation | — |
| [examples/crypto_ccs/annotated_api/aes.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/aes.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/attacker.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/attacker.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/gcm.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/gcm.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/havege.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/havege.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/havege_util.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/havege_util.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/macro_defines.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/macro_defines.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/mbedTLS_definitions.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/mbedTLS_definitions.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/mbedTLS_definitions.vfmanifest](../../../verifast-26.01/examples/crypto_ccs/annotated_api/mbedTLS_definitions.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/crypto_ccs/annotated_api/net.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/net.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/pk.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/pk.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/rsa.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/rsa.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/annotated_api/sha512.h](../../../verifast-26.01/examples/crypto_ccs/annotated_api/sha512.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/crypto_ccs.mysh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs.mysh) | Verifikations-/Testszenario für mysh. | Skriptoptionen (Auszug): -allow_assume, -fno-strict-aliasing |
| [examples/crypto_ccs/crypto_ccs/crypto.h](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/crypto_ccs/crypto.vfmanifest](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/auxiliary_definitions.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/auxiliary_definitions.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/ccs.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/ccs.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/crypto_chars.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/crypto_chars.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/cryptogram.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/cryptogram.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/cryptogram_levels.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/cryptogram_levels.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/decryption.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/decryption.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/identifiers.h](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/identifiers.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/interpret.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/interpret.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/memcmp.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/memcmp.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/principals.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/principals.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/public_chars.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/public_chars.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/public_invariant.gh](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/public_invariant.gh) | Ghost-Header / Beweisbibliothek. | assume im Text |
| [examples/crypto_ccs/crypto_ccs/crypto/random.h](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/random.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/crypto_ccs/crypto/zeroize.h](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto/zeroize.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/crypto_ccs/crypto_string.h](../../../verifast-26.01/examples/crypto_ccs/crypto_ccs/crypto_string.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/libann_polarssl.dll.vfmanifest](../../../verifast-26.01/examples/crypto_ccs/libann_polarssl.dll.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/crypto_ccs/protocols/Makefile](../../../verifast-26.01/examples/crypto_ccs/protocols/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/crypto_ccs/protocols/auth_enc/auth_enc.h](../../../verifast-26.01/examples/crypto_ccs/protocols/auth_enc/auth_enc.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/dummy/dummy.h](../../../verifast-26.01/examples/crypto_ccs/protocols/dummy/dummy.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/enc_and_hmac/enc_and_hmac.h](../../../verifast-26.01/examples/crypto_ccs/protocols/enc_and_hmac/enc_and_hmac.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/enc_then_hmac/enc_then_hmac.h](../../../verifast-26.01/examples/crypto_ccs/protocols/enc_then_hmac/enc_then_hmac.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/general.h](../../../verifast-26.01/examples/crypto_ccs/protocols/general.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/hmac/hmac.h](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac/hmac.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/hmac_then_enc/hmac_then_enc.h](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc/hmac_then_enc.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/hmac_then_enc_nested/hmac_then_enc_nested.h](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc_nested/hmac_then_enc_nested.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/hmac_then_enc_tagged/hmac_then_enc_tagged.h](../../../verifast-26.01/examples/crypto_ccs/protocols/hmac_then_enc_tagged/hmac_then_enc_tagged.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/nsl/nsl.h](../../../verifast-26.01/examples/crypto_ccs/protocols/nsl/nsl.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/rpc/rpc.h](../../../verifast-26.01/examples/crypto_ccs/protocols/rpc/rpc.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/sign/sign.h](../../../verifast-26.01/examples/crypto_ccs/protocols/sign/sign.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/protocols/verify_nsl.sh](../../../verifast-26.01/examples/crypto_ccs/protocols/verify_nsl.sh) | Shell-/Hilfsskript. | — |
| [examples/crypto_ccs/protocols/yahalom/yahalom.h](../../../verifast-26.01/examples/crypto_ccs/protocols/yahalom/yahalom.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/Makefile](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/crypto_ccs/symbolic_model/bin/README.txt](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/bin/README.txt) | Mitgelieferte Dokumentation / Textdatei | — |
| [examples/crypto_ccs/symbolic_model/include/proof_obligations.gh](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/include/proof_obligations.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/symbolic_model/include/switch_primitives.gh](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/include/switch_primitives.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/symbolic_model/include/symbolic.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/include/symbolic.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/protocols/Makefile](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/crypto_ccs/symbolic_model/protocols/dummy_protocol/dummy_protocol.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/dummy_protocol/dummy_protocol.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/protocols/recursive_otway_rees/recursive_otway_rees.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/recursive_otway_rees/recursive_otway_rees.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/protocols/rpc/rpc.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/rpc/rpc.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/protocols/secure_storage/secure_storage.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/secure_storage/secure_storage.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/protocols/secure_storage_asym/secure_storage_asym.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/protocols/secure_storage_asym/secure_storage_asym.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/asymmetric_authenticated_encryption.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/asymmetric_authenticated_encryption.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/asymmetric_encrypted_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/asymmetric_encrypted_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/asymmetric_signature_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/asymmetric_signature_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/data_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/data_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/debug.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/debug.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/deserialization.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/deserialization.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/general.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/general.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/hash_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/hash_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/hmac_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/hmac_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/invariants.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/invariants.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/item_constraints.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/item_constraints.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/item_tags.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/item_tags.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/key_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/key_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/key_register.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/key_register.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/network.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/network.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/nonce_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/nonce_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/pair_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/pair_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/principal_ids.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/principal_ids.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/serialization.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/serialization.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/switch_primitives.gh](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/switch_primitives.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/crypto_ccs/symbolic_model/src/symmetric_encrypted_item.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/symmetric_encrypted_item.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/src/well_formed.h](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/src/well_formed.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/crypto_ccs/symbolic_model/tools/switch_primitives.py](../../../verifast-26.01/examples/crypto_ccs/symbolic_model/tools/switch_primitives.py) | Hilfsskript. | — |

## Heartbleed-Fallstudie

Bereich: `examples/heartbleed`

TLS-Heartbeat-Code und seine Speichergrenzen; kein allgemeines Sicherheitszertifikat für OpenSSL.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/heartbleed/t1_lib.c](../../../verifast-26.01/examples/heartbleed/t1_lib.c) | Stichworte: Verträge. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/heartbleed/openssl.h](../../../verifast-26.01/examples/heartbleed/openssl.h) | C/C++-Header und Schnittstellenverträge. | — |

## Helloproc und Kernel Verification Kit

Bereich: `examples/helloproc`

Linux-/proc-Modul und Wrapper-APIs mit formalen Verträgen; Verifikation und echtes Kernel-Build sind verschiedene Schritte.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/helloproc/helloproc_main.c](../../../verifast-26.01/examples/helloproc/helloproc_main.c) | Typen: vf_mutex, vf_procfs_dir, vf_procfs_file. Funktionen/Methoden: read_proc_callback, helloproc_main_module_init, helloproc_main_module_exit. Stichworte: Verträge, Prädikate. | — |
| [examples/helloproc/vf_autogenerated_initexit_proxy_helloproc_main.c](../../../verifast-26.01/examples/helloproc/vf_autogenerated_initexit_proxy_helloproc_main.c) | Funktionen/Methoden: helloproc_main_module_init, helloproc_main_module_exit. | — |
| [examples/helloproc/vf_mem.c](../../../verifast-26.01/examples/helloproc/vf_mem.c) | Funktionen/Methoden: vf_kfree, vf_kmalloc, vf_kzalloc, vf_memcpy, vf_copy_from_user. | — |
| [examples/helloproc/vf_mutex.c](../../../verifast-26.01/examples/helloproc/vf_mutex.c) | Typen: vf_mutex. Funktionen/Methoden: vf_mutex_create, vf_mutex_dispose, vf_mutex_lock, vf_mutex_unlock. | — |
| [examples/helloproc/vf_printk.c](../../../verifast-26.01/examples/helloproc/vf_printk.c) | Funktionen/Methoden: vf_printk. | — |
| [examples/helloproc/vf_procfs.c](../../../verifast-26.01/examples/helloproc/vf_procfs.c) | Typen: vf_procfs_dir, vf_procfs_callback_handle, file_operations, vf_procfs_file, proc_dir_entry. Funktionen/Methoden: vf_procfs_mkdir, vf_procfs_seq_show, vf_procfs_seq_open, vf_procfs_put_char, vf_procfs_put_int, vf_procfs_is_buffer_full, vf_procfs_rmdir. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/helloproc/Makefile](../../../verifast-26.01/examples/helloproc/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/helloproc/Makefile_template.make](../../../verifast-26.01/examples/helloproc/Makefile_template.make) | Make-Baustein. | — |
| [examples/helloproc/helloproc.mysh](../../../verifast-26.01/examples/helloproc/helloproc.mysh) | Verifikations-/Testszenario für mysh. | — |
| [examples/helloproc/helloproc_README.txt](../../../verifast-26.01/examples/helloproc/helloproc_README.txt) | Mitgelieferte Dokumentation / Textdatei | — |
| [examples/helloproc/include_ignored_by_verifast.h](../../../verifast-26.01/examples/helloproc/include_ignored_by_verifast.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/limits.h](../../../verifast-26.01/examples/helloproc/limits.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/lnxmod_proxy_autogen.ml](../../../verifast-26.01/examples/helloproc/lnxmod_proxy_autogen.ml) | OCaml-Hilfsprogramm. | — |
| [examples/helloproc/vf_README.txt](../../../verifast-26.01/examples/helloproc/vf_README.txt) | Mitgelieferte Dokumentation / Textdatei | — |
| [examples/helloproc/vf_autogenerated_initexit_proxy_helloproc_main.vfmanifest](../../../verifast-26.01/examples/helloproc/vf_autogenerated_initexit_proxy_helloproc_main.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/helloproc/vf_buildsystem.make](../../../verifast-26.01/examples/helloproc/vf_buildsystem.make) | Make-Baustein. | — |
| [examples/helloproc/vf_cleanup_debt.h](../../../verifast-26.01/examples/helloproc/vf_cleanup_debt.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_initexit.h](../../../verifast-26.01/examples/helloproc/vf_initexit.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_mem.h](../../../verifast-26.01/examples/helloproc/vf_mem.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_mem.vfmanifest](../../../verifast-26.01/examples/helloproc/vf_mem.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/helloproc/vf_mutex.h](../../../verifast-26.01/examples/helloproc/vf_mutex.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_mutex.vfmanifest](../../../verifast-26.01/examples/helloproc/vf_mutex.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/helloproc/vf_mutex_impl.h](../../../verifast-26.01/examples/helloproc/vf_mutex_impl.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_printk.h](../../../verifast-26.01/examples/helloproc/vf_printk.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_printk.vfmanifest](../../../verifast-26.01/examples/helloproc/vf_printk.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/helloproc/vf_procfs.h](../../../verifast-26.01/examples/helloproc/vf_procfs.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/helloproc/vf_procfs.vfmanifest](../../../verifast-26.01/examples/helloproc/vf_procfs.vfmanifest) | Link-Manifest, kein ausführbares Beispiel. | — |
| [examples/helloproc/vf_procfs_impl.h](../../../verifast-26.01/examples/helloproc/vf_procfs_impl.h) | C/C++-Header und Schnittstellenverträge. | — |

## Sancus

Bereich: `examples/sancus`

Geschützte Module, Zugriffskontrolle und eingebettete System-Schnittstellen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/sancus/example.c](../../../verifast-26.01/examples/sancus/example.c) | Typen: ReaderOutput_s. Funktionen/Methoden: print_bytes, printf_wrapper_0, SM_ENTRY, main, putchar. Stichworte: Verträge, Invarianten, Prädikate. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/sancus/Makefile](../../../verifast-26.01/examples/sancus/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/sancus/vfinclude/msp430.h](../../../verifast-26.01/examples/sancus/vfinclude/msp430.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/sancus/vfinclude/sancus/sm_support.h](../../../verifast-26.01/examples/sancus/vfinclude/sancus/sm_support.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/sancus/vfinclude/uint_prelude.h](../../../verifast-26.01/examples/sancus/vfinclude/uint_prelude.h) | C/C++-Header und Schnittstellenverträge. | — |

## USB-Tastaturtreiber

Bereich: `examples/usbkbd`

USB-Boot-Protocol-Treiber mit umfangreichen Linux-/USB-/Input-Spezifikationen.

### Programmquellen

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/usbkbd/build/usbkbd_keycodes.c](../../../verifast-26.01/examples/usbkbd/build/usbkbd_keycodes.c) | C-Quelltext | — |
| [examples/usbkbd/build/usbkbd_verified.c](../../../verifast-26.01/examples/usbkbd/build/usbkbd_verified.c) | C-Quelltext | — |
| [examples/usbkbd/src/usbkbd_keycodes.c](../../../verifast-26.01/examples/usbkbd/src/usbkbd_keycodes.c) | Funktionen/Methoden: load_one_keycode, load_keycodes. Stichworte: Verträge. | — |
| [examples/usbkbd/src/usbkbd_patched.c](../../../verifast-26.01/examples/usbkbd/src/usbkbd_patched.c) | Typen: usb_kbd, input_dev, usb_device, urb, usb_ctrlrequest, …. Funktionen/Methoden: usb_kbd_irq, usb_kbd_led, usb_kbd_open, usb_kbd_close, usb_kbd_alloc_mem, usb_kbd_free_mem, usb_kbd_disconnect. | — |
| [examples/usbkbd/src/usbkbd_unpatched.c](../../../verifast-26.01/examples/usbkbd/src/usbkbd_unpatched.c) | Typen: usb_kbd, input_dev, usb_device, urb, usb_ctrlrequest, …. Funktionen/Methoden: usb_kbd_irq, usb_kbd_led, usb_kbd_open, usb_kbd_close, usb_kbd_alloc_mem, usb_kbd_free_mem, usb_kbd_disconnect. | — |
| [examples/usbkbd/src/usbkbd_verified.c](../../../verifast-26.01/examples/usbkbd/src/usbkbd_verified.c) | Typen: usb_kbd, input_dev, usb_device, urb, usb_ctrlrequest, …. Funktionen/Methoden: usb_kbd_irq, usb_kbd_alloc_mem, usb_kbd_free_mem, usb_kbd_led, usb_kbd_open, foo, get_rid_of_countdiff, …. Stichworte: Verträge, Invarianten, Terminierung, Prädikate, Lemmas. | assume im Text |
| [examples/usbkbd/src/usbmouse.c](../../../verifast-26.01/examples/usbkbd/src/usbmouse.c) | Typen: usb_mouse, usb_device, input_dev, urb, usb_host_endpoint, …. Funktionen/Methoden: usb_mouse_irq, usb_mouse_event_dummy, usb_mouse_open, usb_mouse_close, forall_equals_all_eq_char_of_uchar, usb_mouse_probe, usb_mouse_disconnect. Stichworte: Verträge, Lemmas. | assume im Text |
| [examples/usbkbd/src/usbmouse_original.c](../../../verifast-26.01/examples/usbkbd/src/usbmouse_original.c) | Typen: usb_mouse, usb_device, input_dev, urb, usb_host_interface, …. Funktionen/Methoden: usb_mouse_irq, usb_mouse_open, usb_mouse_close, usb_mouse_probe, usb_mouse_disconnect. | — |

### Spezifikationen, Skripte und Begleitdateien

| Datei | Inhalt / Orientierung | Hinweise |
| --- | --- | --- |
| [examples/usbkbd/README.md](../../../verifast-26.01/examples/usbkbd/README.md) | Mitgelieferte Dokumentation | — |
| [examples/usbkbd/build/Makefile](../../../verifast-26.01/examples/usbkbd/build/Makefile) | Buildregeln; nicht automatisch ein Verifikationsskript. | — |
| [examples/usbkbd/build/ghost-facade.h](../../../verifast-26.01/examples/usbkbd/build/ghost-facade.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/build/initcode.h](../../../verifast-26.01/examples/usbkbd/build/initcode.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/build/usbkbd_keycodes.h](../../../verifast-26.01/examples/usbkbd/build/usbkbd_keycodes.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/build/vf_module_license_gpl.h](../../../verifast-26.01/examples/usbkbd/build/vf_module_license_gpl.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/equals.h](../../../verifast-26.01/examples/usbkbd/src/equals.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/ghost-facade.h](../../../verifast-26.01/examples/usbkbd/src/ghost-facade.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/ghost-fields.gh](../../../verifast-26.01/examples/usbkbd/src/ghost-fields.gh) | Ghost-Header / Beweisbibliothek. | — |
| [examples/usbkbd/src/initcode.h](../../../verifast-26.01/examples/usbkbd/src/initcode.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/compiler.h](../../../verifast-26.01/examples/usbkbd/src/linux/compiler.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/device.h](../../../verifast-26.01/examples/usbkbd/src/linux/device.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/errno.h](../../../verifast-26.01/examples/usbkbd/src/linux/errno.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/gfp.h](../../../verifast-26.01/examples/usbkbd/src/linux/gfp.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/hid.h](../../../verifast-26.01/examples/usbkbd/src/linux/hid.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/init.h](../../../verifast-26.01/examples/usbkbd/src/linux/init.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/input.h](../../../verifast-26.01/examples/usbkbd/src/linux/input.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/kernel.h](../../../verifast-26.01/examples/usbkbd/src/linux/kernel.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/mod_devicetable.h](../../../verifast-26.01/examples/usbkbd/src/linux/mod_devicetable.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/module.h](../../../verifast-26.01/examples/usbkbd/src/linux/module.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/printk.h](../../../verifast-26.01/examples/usbkbd/src/linux/printk.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/slab.h](../../../verifast-26.01/examples/usbkbd/src/linux/slab.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/slab_def.h](../../../verifast-26.01/examples/usbkbd/src/linux/slab_def.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/spinlock.h](../../../verifast-26.01/examples/usbkbd/src/linux/spinlock.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/spinlock_types.h](../../../verifast-26.01/examples/usbkbd/src/linux/spinlock_types.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/stddef.h](../../../verifast-26.01/examples/usbkbd/src/linux/stddef.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/string.h](../../../verifast-26.01/examples/usbkbd/src/linux/string.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/types.h](../../../verifast-26.01/examples/usbkbd/src/linux/types.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/usb.h](../../../verifast-26.01/examples/usbkbd/src/linux/usb.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/usb/ch9.h](../../../verifast-26.01/examples/usbkbd/src/linux/usb/ch9.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/linux/usb/input.h](../../../verifast-26.01/examples/usbkbd/src/linux/usb/input.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/usbkbd-patch1-HID-usbkbd-synchronize-LED-URB-submission.patch](../../../verifast-26.01/examples/usbkbd/src/usbkbd-patch1-HID-usbkbd-synchronize-LED-URB-submission.patch) | Patch / Änderungsvorschlag. | — |
| [examples/usbkbd/src/usbkbd-patch2-HID-usbkbd-kill-LED-URB-on-disconnect.patch](../../../verifast-26.01/examples/usbkbd/src/usbkbd-patch2-HID-usbkbd-kill-LED-URB-on-disconnect.patch) | Patch / Änderungsvorschlag. | — |
| [examples/usbkbd/src/usbkbd_keycodes.h](../../../verifast-26.01/examples/usbkbd/src/usbkbd_keycodes.h) | C/C++-Header und Schnittstellenverträge. | — |
| [examples/usbkbd/src/vf_module_license_gpl.h](../../../verifast-26.01/examples/usbkbd/src/vf_module_license_gpl.h) | C/C++-Header und Schnittstellenverträge. | — |
