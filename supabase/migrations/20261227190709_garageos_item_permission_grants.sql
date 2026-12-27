-- get_work_order_details is an invoker RPC available to the backend as well
-- as signed-in clients. It calls this helper with the caller's privileges.
grant execute on function garageos_private.can_edit_order_items(uuid, uuid) to service_role;
